import 'server-only';
import { sampleStore } from '@/lib/sampleStore';
import { getMetadataSpecialists } from '@/modules/admin';
import { tickets as seedTickets } from './mockData';

// The Approvals module's public functions: the only way the rest of the app gets its data.
// The rules are in section 7 of docs/PRD.md; comments name them as AP-1, AP-2 and so on.

// Tickets live in memory until there is a database. Reloading a page brings back the sample ones, so nothing done
// while trying GAMMA out is kept (see sampleStore).
const store = sampleStore('gammaTickets', seedTickets);
const tickets = store.data;

// The metadata specialist council comes from the Admin module, loaded with the tickets so a change in the Admin
// Panel applies at once.
let metadataSpecialists = [];
const sync = async () => {
  await store.sync();
  metadataSpecialists = await getMetadataSpecialists();
};

const STAGES = ['steward', 'owner', 'specialist'];
const KIND_CODE = { dataset: 'DS', data_element: 'DE' };

const findTicket = (id) => tickets.find((ticket) => ticket.id === id);
const linkedOf = (ticket) => (ticket.linkedId ? findTicket(ticket.linkedId) : null);
const activeItems = (ticket) => ticket.items.filter((item) => !item.deletedAt);
const decisionOf = (item, stage) => item.decisions.find((decision) => decision.stage === stage);
const isApprovedAt = (item, stage) => decisionOf(item, stage)?.decision === 'approved';

/**
 * Where an item is: approved, rejected or retracted at a stage, or waiting at the first stage without a decision
 * (AP-5). A retraction is the submitter's own rejection (AP-30), so it stops the item the same way.
 */
const progressOf = (item) => {
  for (const stage of STAGES) {
    const decision = decisionOf(item, stage);
    if (!decision) return { status: 'waiting', stage };
    if (decision.decision !== 'approved') return { status: decision.decision, stage, decision };
  }
  return { status: 'approved', stage: null };
};

/** AP-19, AP-24, AP-30, AP-32: one short status for the list. */
const statusOf = (ticket) => {
  if (ticket.archivedAt) return 'archived';
  if (ticket.cancelledAt) return 'cancelled';
  const progress = activeItems(ticket).map(progressOf);
  if (progress.some(({ status }) => status === 'rejected')) return 'rejected';
  if (progress.some(({ status }) => status === 'retracted')) return 'retracted';
  if (progress.every(({ status }) => status === 'approved')) return 'approved';
  return 'waiting';
};

const isHalted = (ticket) => Boolean(ticket.archivedAt);

const ownersApproved = (ticket) => activeItems(ticket).every((item) => isApprovedAt(item, 'owner'));
const isOut = (ticket) => !ticket || Boolean(ticket.cancelledAt);

/** AP-8, AP-10: the specialist step opens once every owner approved, and for a dataset, once its data elements got there too. */
const specialistOpen = (ticket) => {
  if (!ownersApproved(ticket)) return false;
  if (ticket.kind === 'data_element') return true;
  const linked = linkedOf(ticket);
  return isOut(linked) || ownersApproved(linked);
};

/** AP-12: a dataset is approved only after its data elements are. */
const elementsApproved = (ticket) => {
  const linked = ticket.kind === 'dataset' ? linkedOf(ticket) : null;
  return isOut(linked) || statusOf(linked) === 'approved';
};

/** Whether `person` may decide on `item` now. */
const canDecide = (ticket, item, person) => {
  const { status, stage } = progressOf(item);
  // AP-30, AP-32: nobody decides on a retracted or archived ticket.
  if (ticket.cancelledAt || ticket.archivedAt || item.deletedAt || status !== 'waiting') return false;
  if (stage === 'steward') return person === item.steward;
  if (stage === 'owner') return person === item.owner;
  return (
    metadataSpecialists.includes(person) &&
    person !== ticket.submittedBy && // AP-16
    specialistOpen(ticket) &&
    (!ticket.specialist || ticket.specialist === person) // AP-11
  );
};

const canApprove = (ticket, item, person) =>
  canDecide(ticket, item, person) && (progressOf(item).stage !== 'specialist' || elementsApproved(ticket));

const isSubmitterOf = (ticket, person) => person === ticket.submittedBy;

/** AP-30: the submitter takes back a ticket that is waiting. */
const canRetract = (ticket, person) => isSubmitterOf(ticket, person) && statusOf(ticket) === 'waiting';

/**
 * AP-21, AP-22, AP-31: the submitter edits a rejected or retracted ticket; a waiting one is retracted first. Changes
 * such as deleting a data element happen while editing.
 */
const canEdit = (ticket, person) => isSubmitterOf(ticket, person) && ['rejected', 'retracted'].includes(statusOf(ticket));

/** AP-32: the submitter archives a rejected or retracted ticket they don't want to continue. */
const canArchive = canEdit;

const roleName = (stage, division) =>
  stage === 'specialist' ? 'metadata specialist' : `data ${stage} of ${division}`;

/** What an item is waiting for, in words. */
const describeProgress = (ticket, item) => {
  const progress = progressOf(item);
  if (progress.status === 'approved') return { status: 'approved', label: 'Approved' };
  if (progress.status === 'rejected') {
    const { by, reason } = progress.decision;
    return { status: 'rejected', label: `Rejected by ${by}`, detail: roleName(progress.stage, item.division), reason };
  }
  if (progress.status === 'retracted') {
    return {
      status: 'retracted',
      label: `Retracted by ${progress.decision.by}`,
      detail: `At the ${progress.stage === 'specialist' ? 'metadata specialist' : `data ${progress.stage}`} step`,
    };
  }
  // AP-32: an archived ticket waits for nobody. Say where the item was.
  const halted = ticket.archivedAt ? 'Archived' : null;
  if (halted) {
    const where =
      progress.stage !== 'specialist'
        ? `It was with the data ${progress.stage}, ${item[progress.stage]}`
        : specialistOpen(ticket)
          ? 'It was with the metadata specialist'
          : `It was waiting for ${ticket.kind === 'dataset' ? 'its data elements' : 'the other divisions'}`;
    return { status: 'halted', label: halted, detail: where };
  }
  if (progress.stage === 'steward') return { status: 'waiting', label: 'With data steward', detail: item.steward };
  if (progress.stage === 'owner') return { status: 'waiting', label: 'With data owner', detail: item.owner };
  if (!specialistOpen(ticket)) {
    return {
      status: 'waiting',
      label: ticket.kind === 'dataset' ? 'Waiting for data elements' : 'Waiting for the other divisions',
      detail: 'Then the metadata specialist',
    };
  }
  return { status: 'waiting', label: 'With metadata specialist', detail: ticket.specialist ?? 'Any specialist' };
};

/** How far one stage of a branch has got, for the approval chain. */
const stageStatus = (items, stage, isOpen) => {
  const decisions = items.map((item) => decisionOf(item, stage));
  if (decisions.some((decision) => decision?.decision === 'rejected')) return 'rejected';
  if (decisions.some((decision) => decision?.decision === 'retracted')) return 'retracted';
  if (decisions.length && decisions.every((decision) => decision?.decision === 'approved')) {
    if (decisions.every((decision) => decision.skipped)) return 'skipped';
    return decisions.every((decision) => decision.automatic) ? 'automatic' : 'approved';
  }
  if (items.some((item) => progressOf(item).status === 'waiting' && progressOf(item).stage === stage) && isOpen) {
    return 'waiting';
  }
  return 'not_started';
};

/** AP-5, AP-6: one branch per owner division, in the order the items came. */
const branchesOf = (ticket) => {
  const byDivision = new Map();
  for (const item of activeItems(ticket)) {
    if (!byDivision.has(item.division)) byDivision.set(item.division, []);
    byDivision.get(item.division).push(item);
  }
  return [...byDivision.values()].map((items) => {
    const [{ division, steward, owner }] = items;
    // A division without a data steward or data owner skips that step: N/A in the chain.
    return {
      division,
      steward: { name: steward ?? 'N/A', status: stageStatus(items, 'steward', !isHalted(ticket)) },
      owner: { name: owner ?? 'N/A', status: stageStatus(items, 'owner', !isHalted(ticket)) },
    };
  });
};

const specialistStage = (ticket) => {
  const items = activeItems(ticket);
  return {
    name: ticket.specialist ?? 'Any specialist',
    status: items.length ? stageStatus(items, 'specialist', specialistOpen(ticket) && !isHalted(ticket)) : 'not_started',
  };
};

const listOfNames = (names) =>
  names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

/** AP-25, AP-27: everything that happened, newest first. Decisions made together are one entry. */
const timelineOf = (ticket) => {
  const groups = new Map();
  for (const item of ticket.items) {
    for (const decision of [...(item.pastDecisions ?? []), ...item.decisions]) {
      const key = [decision.by, decision.at, decision.stage, decision.decision, decision.reason].join('|');
      if (!groups.has(key)) groups.set(key, { ...decision, division: item.division, names: [] });
      groups.get(key).names.push(item.name);
    }
  }

  // A retraction is told once, as the ticket's own event, not per item.
  const decisions = [...groups.values()].filter(({ decision }) => decision !== 'retracted').map(({ by, at, stage, decision, reason, automatic, skipped, division, names }) => {
    if (skipped) {
      return { at, by: 'GAMMA', text: `skipped the data ${stage} step for ${listOfNames(names)}, because ${division} has no data ${stage}` };
    }
    return automatic
      ? {
          at,
          by: 'GAMMA',
          text: `approved ${listOfNames(names)} automatically, because ${by}, the data steward of ${division}, submitted it`,
        }
      : { at, by, text: `(${roleName(stage, division)}) ${decision} ${listOfNames(names)}`, reason };
  });

  // Newest first. Things that happened at the same moment keep their order, reversed.
  return [
    { at: ticket.submittedAt, by: ticket.submittedBy, text: 'submitted this ticket' },
    ...decisions,
    ...ticket.events,
  ]
    .map((entry, order) => ({ entry, order }))
    .sort((a, b) => b.entry.at.localeCompare(a.entry.at) || b.order - a.order)
    .map(({ entry }) => entry);
};

/**
 * What an Edit ticket changes in the repository (PRD 6.2): { kind, of, recordId }, where `of` is the repository
 * dataset or data element and `recordId` the proposed version Business Metadata keeps. A dataset edit names it on the
 * ticket's dataset; a data element edit has no dataset, and its one item names it. Null for anything else.
 */
const editOf = (ticket) => {
  if (ticket.dataset?.editOf) return { kind: 'dataset', of: ticket.dataset.editOf, recordId: ticket.dataset.id };
  const [item] = ticket.dataset ? [] : ticket.items;
  return item?.editOf ? { kind: 'data_element', of: item.editOf, recordId: item.elementId } : null;
};

const summaryOf = (ticket) => ({
  id: ticket.id,
  kind: ticket.kind,
  type: ticket.type,
  // A data element edit has no dataset: the list shows the data element's name instead.
  datasetName: ticket.dataset?.name ?? null,
  elementName: ticket.dataset ? null : (ticket.items[0]?.name ?? null),
  itemCount: activeItems(ticket).length,
  submittedBy: ticket.submittedBy,
  submittedByDivision: ticket.submittedByDivision,
  submittedAt: ticket.submittedAt,
  status: statusOf(ticket),
  linkedId: ticket.linkedId,
});

const newestFirst = (a, b) => b.submittedAt.localeCompare(a.submittedAt) || b.id.localeCompare(a.id);

/**
 * The tickets `person` submitted, the ones waiting for their decision, and the ones they decided, newest first.
 */
export async function getTickets(person) {
  await sync();
  const sorted = [...tickets].sort(newestFirst);
  const waiting = sorted.filter((ticket) => activeItems(ticket).some((item) => canDecide(ticket, item, person)));
  const decided = sorted.filter(
    (ticket) =>
      !waiting.includes(ticket) &&
      ticket.items.some((item) =>
        item.decisions.some((decision) => decision.by === person && !decision.automatic && decision.decision !== 'retracted')
      )
  );

  return {
    outgoing: sorted.filter((ticket) => ticket.submittedBy === person).map(summaryOf),
    waiting: waiting.map(summaryOf),
    decided: decided.map(summaryOf),
  };
}

/** One ticket as `person` sees it, with what they may do on it, or null if there is none. */
export async function getTicket(id, person) {
  await sync();
  const ticket = findTicket(id);
  if (!ticket) return null;
  const linked = linkedOf(ticket);

  const items = activeItems(ticket).map((item) => ({
    id: item.id,
    elementId: item.elementId ?? null, // The submitted data element, for a data element ticket
    name: item.name,
    division: item.division,
    progress: describeProgress(ticket, item),
    stage: progressOf(item).stage, // The step it waits at: steward, owner or specialist; null once approved
    canDecide: canDecide(ticket, item, person),
    canApprove: canApprove(ticket, item, person),
    // AP-39: what approvers should look at again after a resubmission.
    change:
      ticket.revision > 1 && item.changedInRevision === ticket.revision
        ? { kind: item.addedInRevision === ticket.revision ? 'new' : 'changed', revision: ticket.revision }
        : null,
  }));

  // AP-3: a dataset ticket lists every data element in the dataset, the new ones with their approval status.
  const datasetElements = ticket.datasetElements?.map(({ name, elementId, itemId }) => {
    const item = itemId && linked?.items.find((candidate) => candidate.id === itemId);
    return item
      ? { name, isNew: true, elementId: item.elementId, progress: describeProgress(linked, item) }
      : { name, isNew: false, elementId };
  });

  const ownersDone = ownersApproved(ticket);
  return {
    ...summaryOf(ticket),
    revision: ticket.revision,
    datasetId: ticket.dataset?.id ?? null, // The submitted dataset, as Business Metadata keeps it
    datasetDivision: ticket.dataset?.division ?? null,
    edit: editOf(ticket),
    specialist: ticket.specialist,
    cancelledAt: ticket.cancelledAt ?? null,
    retractedAt: activeItems(ticket).flatMap(({ decisions }) => decisions).find(({ decision }) => decision === 'retracted')?.at ?? null,
    archivedAt: ticket.archivedAt ?? null,
    isSubmitter: isSubmitterOf(ticket, person),
    canRetract: canRetract(ticket, person),
    canEdit: canEdit(ticket, person),
    canArchive: canArchive(ticket, person),
    isSpecialist: metadataSpecialists.includes(person),
    waitingForElements: ticket.kind === 'dataset' && ownersDone && !specialistOpen(ticket),
    needsElementsApproved:
      ticket.kind === 'dataset' && specialistOpen(ticket) && !elementsApproved(ticket) && statusOf(ticket) === 'waiting',
    items,
    datasetElements: datasetElements ?? null,
    branches: branchesOf(ticket),
    specialistStage: specialistStage(ticket),
    linked: linked ? summaryOf(linked) : null,
    timeline: timelineOf(ticket),
  };
}

/** Tickets that can still change: not cancelled, archived or concluded. */
const openTickets = () => tickets.filter((ticket) => !ticket.cancelledAt && !ticket.archivedAt && statusOf(ticket) !== 'approved');

/** Steps of `division` that the person in `role` hasn't decided yet, including items waiting to be resubmitted. */
const undecidedSteps = (division, role) =>
  openTickets().flatMap((ticket) =>
    activeItems(ticket)
      .filter((item) => item.division === division && !decisionOf(item, role))
      .map((item) => ({ ticket, item })),
  );

/**
 * Work that waits on someone, for the Admin Panel's warnings: per division, how many steps wait for its data steward
 * and data owner (AD-3), and per metadata specialist, how many tickets they took (AD-4).
 */
export async function getOpenWork() {
  await sync();
  const waiting = {};
  for (const ticket of openTickets()) {
    for (const item of activeItems(ticket)) {
      const { status, stage } = progressOf(item);
      if (status !== 'waiting' || stage === 'specialist') continue;
      waiting[item.division] ??= { steward: 0, owner: 0 };
      waiting[item.division][stage] += 1;
    }
  }
  const taken = {};
  for (const ticket of openTickets().filter((each) => each.specialist)) taken[ticket.specialist] = (taken[ticket.specialist] ?? 0) + 1;
  return { waiting, taken };
}

/**
 * AD-3: `division`'s data steward or data owner (`role`) changed from `from` to `to`. Every step not decided yet moves
 * to the new person; decisions already made stay with whoever made them. The ticket history says so.
 */
export async function handOverSteps({ division, role, from, to }, person) {
  await sync();
  const at = new Date().toISOString();
  const moved = new Map();
  for (const { ticket, item } of undecidedSteps(division, role)) {
    if (item[role] !== from) continue;
    item[role] = to;
    moved.set(ticket, [...(moved.get(ticket) ?? []), item.name]);
  }
  const title = role === 'steward' ? 'data steward' : 'data owner';
  for (const [ticket, names] of moved) {
    ticket.events.push({ at, by: person, text: `made ${to} the ${title} of ${division}, so ${names.join(', ')} now waits for ${to} instead of ${from}` });
  }
  return [...moved.keys()].map(({ id }) => id);
}

/**
 * AD-4: `name` left the metadata specialist council. The tickets they took are released, so any other specialist can
 * take them. Their decisions stay.
 */
export async function releaseTickets(name, person) {
  await sync();
  const at = new Date().toISOString();
  const released = openTickets().filter((ticket) => ticket.specialist === name);
  for (const ticket of released) {
    ticket.specialist = null;
    ticket.events.push({ at, by: person, text: `released this ticket from ${name}, who left the metadata specialist council` });
  }
  return released.map(({ id }) => id);
}

/**
 * What an approved ticket puts in the repository (AP-28, AP-43), for the Business Metadata module to copy:
 * { kind, type, submittedBy, submittedByDivision, submittedAt, approvedAt, records, elementIds }. Each of `records` is
 * { recordId, editOf, steward, owner, specialist }: the submitted record, the repository record an edit changes, and
 * who approved it at each step. `elementIds` is a dataset's data elements once approved, by their record ids.
 */
const approvedRecords = (ticket) => {
  const items = activeItems(ticket);
  const by = (item, stage) => decisionOf(item, stage)?.by ?? null;
  const recordOf = (item, recordId, editOf) => ({
    recordId,
    editOf: editOf ?? null,
    steward: by(item, 'steward'),
    owner: by(item, 'owner'),
    specialist: by(item, 'specialist'),
  });
  const linked = linkedOf(ticket);
  const linkedItems = linked && !linked.cancelledAt ? activeItems(linked) : [];
  return {
    kind: ticket.kind,
    type: ticket.type,
    submittedBy: ticket.submittedBy,
    submittedByDivision: ticket.submittedByDivision,
    submittedAt: ticket.submittedAt,
    approvedAt: items.map((item) => decisionOf(item, 'specialist').at).sort().at(-1),
    records:
      ticket.kind === 'dataset'
        ? [recordOf(items[0], ticket.dataset.id, ticket.dataset.editOf)]
        : items.map((item) => recordOf(item, item.elementId, item.editOf)),
    elementIds:
      ticket.kind === 'dataset'
        ? ticket.datasetElements
            .map(({ elementId, itemId }) => elementId ?? linkedItems.find((item) => item.id === itemId)?.elementId)
            .filter(Boolean)
        : [],
  };
};

/**
 * `person` approves or rejects some items of a ticket (AP-7). A rejection needs a reason (AP-20). The first
 * specialist decision takes the ticket and its linked one for that specialist (AP-11). `blocked` is { [item id]: why }
 * for items a metadata specialist may not approve, such as a data element whose name is already taken (PRD AP-49).
 */
export async function decide({ ticketId, itemIds, decision, reason, blocked = {} }, person) {
  await sync();
  const ticket = findTicket(ticketId);
  if (!ticket) throw new Error('This ticket no longer exists.');
  if (!['approved', 'rejected'].includes(decision)) throw new Error('Choose to approve or reject.');
  if (decision === 'rejected' && !reason?.trim()) throw new Error('Write why you are rejecting it.');

  const items = activeItems(ticket).filter((item) => itemIds.includes(item.id));
  if (items.length === 0 || items.length !== itemIds.length) throw new Error('Some of these items are no longer in the ticket.');
  const allowed = decision === 'approved' ? canApprove : canDecide;
  const refused = items.find((item) => !allowed(ticket, item, person));
  if (refused) throw new Error(`You can't decide on ${refused.name} now. Reload the page to see where it is.`);
  const stopped = decision === 'approved' && items.find((item) => progressOf(item).stage === 'specialist' && blocked[item.id]);
  if (stopped) throw new Error(blocked[stopped.id]);

  const at = new Date().toISOString();
  for (const item of items) {
    const { stage } = progressOf(item);
    if (stage === 'specialist' && !ticket.specialist) {
      const linked = linkedOf(ticket);
      const takesLinked = linked && !linked.cancelledAt && !linked.specialist;
      for (const taken of takesLinked ? [ticket, linked] : [ticket]) {
        taken.specialist = person;
        const other = taken === ticket ? linked : ticket;
        taken.events.push({ at, by: person, text: takesLinked ? `took this ticket and ${other.id}` : 'took this ticket' });
      }
    }
    item.decisions.push({ stage, decision, by: person, at, ...(decision === 'rejected' && { reason: reason.trim() }) });
  }
}

/**
 * What every approved ticket puts in the repository (AP-28, AP-43), data element tickets first, since a dataset is
 * approved only after its data elements (AP-12). See `approvedRecords` for the shape.
 */
export async function getApprovedTickets() {
  await sync();
  return tickets
    .filter((ticket) => statusOf(ticket) === 'approved')
    .sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'data_element' ? -1 : 1))
    .map(approvedRecords);
}

/**
 * The submitter retracts a waiting ticket (AP-30), and its linked ticket with it when that one is waiting too. It
 * works like a rejection by the submitter: approvals stay for whatever is left unchanged, and what changes starts
 * again from the steward when resubmitted (AP-21). Returns the ids of the tickets retracted.
 */
export async function retractTicket({ ticketId }, person) {
  await sync();
  const ticket = findTicket(ticketId);
  if (!ticket || !canRetract(ticket, person)) throw new Error("You can't retract this ticket. Reload the page to see where it is.");

  const linked = linkedOf(ticket);
  const retracted = [ticket, ...(linked && statusOf(linked) === 'waiting' ? [linked] : [])];
  const at = new Date().toISOString();
  for (const each of retracted) {
    // Every item still waiting gets the submitter's retraction at the step it reached, like a rejection.
    for (const item of activeItems(each)) {
      const { status, stage } = progressOf(item);
      if (status === 'waiting') item.decisions.push({ stage, decision: 'retracted', by: person, at });
    }
    const other = retracted.find((candidate) => candidate !== each);
    each.events.push({ at, by: person, text: other ? `retracted this ticket and ${other.id}` : 'retracted this ticket' });
  }
  return retracted.map(({ id }) => id);
}

/**
 * The submitter archives a rejected or retracted ticket they don't want to continue (AP-32). Its linked ticket goes
 * with it unless that one is already concluded. Archiving is final. Returns the ids of the tickets archived.
 */
export async function archiveTicket({ ticketId }, person) {
  await sync();
  const ticket = findTicket(ticketId);
  if (!ticket || !canArchive(ticket, person)) throw new Error("You can't archive this ticket. Reload the page to see where it is.");

  const linked = linkedOf(ticket);
  const goesToo = linked && ['waiting', 'rejected', 'retracted'].includes(statusOf(linked));
  const archived = [ticket, ...(goesToo ? [linked] : [])];
  const at = new Date().toISOString();
  for (const each of archived) {
    each.archivedAt = at;
    const other = archived.find((candidate) => candidate !== each);
    each.events.push({ at, by: person, text: other ? `archived this ticket and ${other.id}` : 'archived this ticket' });
  }
  return archived.map(({ id }) => id);
}

/**
 * The submitter deletes a new data element while editing the ticket (AP-22). Editing isn't built yet, so nothing
 * calls this for now. It leaves the ticket and the dataset. A dataset keeps at least
 * one data element (AP-23), and a ticket with none left is cancelled (AP-24).
 */
export async function deleteDataElement({ ticketId, itemId }, person) {
  await sync();
  const ticket = findTicket(ticketId);
  if (!ticket || ticket.kind !== 'data_element' || !canEdit(ticket, person)) throw new Error("You can't delete data elements from this ticket.");
  const item = activeItems(ticket).find((candidate) => candidate.id === itemId);
  if (!item) throw new Error('This data element is no longer in the ticket.');

  const datasetTicket = linkedOf(ticket);
  if (!datasetTicket) throw new Error("This data element isn't part of a dataset ticket.");
  if (datasetTicket.datasetElements.length <= 1) {
    throw new Error(`${ticket.dataset.name} must keep at least one data element. Add another one to the dataset first.`);
  }

  const at = new Date().toISOString();
  item.deletedAt = at;
  item.deletedBy = person;
  ticket.events.push({ at, by: person, text: `deleted ${item.name}` });
  datasetTicket.datasetElements = datasetTicket.datasetElements.filter((element) => element.itemId !== itemId);
  datasetTicket.events.push({ at, by: person, text: `removed ${item.name} from the dataset` });

  if (activeItems(ticket).length === 0) {
    ticket.cancelledAt = at;
    ticket.events.push({ at, by: 'GAMMA', text: 'cancelled this ticket, because it has no data elements left' });
  }
}

/** The two tickets of a submission: { dataset, elements }, either of which may be null. */
const pairOf = (ticket) => {
  const both = [ticket, linkedOf(ticket)].filter(Boolean);
  return { dataset: both.find(({ kind }) => kind === 'dataset') ?? null, elements: both.find(({ kind }) => kind === 'data_element') ?? null };
};

/**
 * The decisions an item starts with. AP-13, AP-14: a division's steward step is approved automatically when its
 * steward submits. A division without a data steward or data owner skips that step, so the item goes on to the next
 * one, and to the metadata specialist when it has neither (PRD AP-48).
 */
const firstDecisions = (submittedBy, { steward, owner }, at) => {
  const skip = (stage) => ({ stage, decision: 'approved', by: null, at, skipped: true });
  return [
    !steward ? skip('steward') : steward === submittedBy && { stage: 'steward', decision: 'approved', by: submittedBy, at, automatic: true },
    !owner && skip('owner'),
  ].filter(Boolean);
};

const nextTicketId = (kind) => {
  const number = Math.max(0, ...tickets.filter((ticket) => ticket.kind === kind).map((ticket) => ticket.number)) + 1;
  return { id: `DG-${KIND_CODE[kind]}-${number}`, number };
};

/**
 * What the edit form needs to know about a submission (AP-34, AP-35), or null if `person` can't edit it: both ticket
 * ids, the revision a resubmission becomes, the dataset and its data elements in order, and where each item is.
 * `states` is keyed by 'dataset' and by each new data element's id.
 */
export async function getSubmissionForEdit(ticketId, person) {
  await sync();
  const ticket = findTicket(ticketId);
  if (!ticket || !canEdit(ticket, person)) return null;
  const { dataset, elements } = pairOf(ticket);
  if ([dataset, elements].some((each) => each?.archivedAt)) return null;

  const stateOf = (owner, item) => {
    const { status } = progressOf(item);
    return {
      ...describeProgress(owner, item),
      // AP-35: someone already approved it, so changing it throws that away.
      hasApprovals: item.decisions.some(({ decision, automatic, skipped }) => decision === 'approved' && !automatic && !skipped),
      restarts: ['rejected', 'retracted'].includes(status),
    };
  };
  // A data element edit has no dataset: it is edited on its own, in the data element edit form.
  if (!dataset) {
    const item = editOf(ticket) && activeItems(ticket)[0];
    if (!item) return null;
    return {
      ticketId,
      ticketIds: [ticket.id],
      revision: ticket.revision + 1,
      elementEdit: { elementId: item.elementId, of: item.editOf },
      states: { [item.elementId]: stateOf(ticket, item) },
    };
  }

  const newItems = elements && !elements.cancelledAt ? activeItems(elements) : [];

  return {
    ticketId,
    ticketIds: [dataset.id, elements?.id].filter(Boolean),
    revision: dataset.revision + 1,
    datasetId: dataset.dataset.id,
    elements: dataset.datasetElements.map(({ elementId, itemId }) => {
      const item = itemId && newItems.find(({ id }) => id === itemId);
      return item ? { id: item.elementId, isNew: true } : { id: elementId, isNew: false };
    }).filter(({ id }) => id),
    newElementIds: newItems.map(({ elementId }) => elementId),
    states: {
      dataset: stateOf(dataset, dataset.items[0]),
      ...Object.fromEntries(newItems.map((item) => [item.elementId, stateOf(elements, item)])),
    },
  };
}

/**
 * Resubmits an edited submission (AP-36, AP-38). `dataset` is { name, division, steward, owner, changed }, each of
 * `elements` is a new data element { elementId, name, division, steward, owner, changed }, and `existingElements` are
 * repository ones { id, name }. New data elements missing from `elements` are deleted. Changed, new, rejected and
 * retracted items start again from the steward; the rest keep their approvals. Returns { ids, revision }.
 */
export async function resubmitSubmission({ ticketId, dataset, existingElements, elements }, person) {
  await sync();
  const ticket = findTicket(ticketId);
  if (!ticket || !canEdit(ticket, person)) throw new Error("You can't edit this submission. Reload the ticket to see where it is.");
  const pair = pairOf(ticket);
  const datasetTicket = pair.dataset;
  let elementTicket = pair.elements;
  if (!datasetTicket || [datasetTicket, elementTicket].some((each) => each?.archivedAt)) {
    throw new Error("This submission is archived, so it can't be resubmitted.");
  }

  const at = new Date().toISOString();
  const restart = (item) => {
    item.pastDecisions = [...(item.pastDecisions ?? []), ...item.decisions];
    item.decisions = firstDecisions(person, item, at);
  };
  const stopped = (item) => ['rejected', 'retracted'].includes(progressOf(item).status);
  const summary = [];

  // The dataset: its own fields restart it; which data elements it has doesn't (open question 2).
  datasetTicket.revision += 1;
  const datasetItem = datasetTicket.items[0];
  const { name, division, steward, owner } = dataset;
  Object.assign(datasetItem, { name, division, steward, owner });
  datasetTicket.dataset = { ...datasetTicket.dataset, name, division };
  if (dataset.changed) {
    datasetItem.changedInRevision = datasetTicket.revision;
    summary.push(`changed the dataset ${name}`);
  }
  if (dataset.changed || stopped(datasetItem)) restart(datasetItem);

  // The data elements: a ticket is opened for the first new one if the submission had none (AP-36).
  if (!elementTicket && elements.length > 0) {
    elementTicket = {
      ...nextTicketId('data_element'),
      kind: 'data_element',
      type: datasetTicket.type,
      submittedBy: datasetTicket.submittedBy,
      submittedByDivision: datasetTicket.submittedByDivision,
      submittedAt: at,
      revision: 0, // Raised to 1 below
      specialist: datasetTicket.specialist,
      linkedId: datasetTicket.id,
      dataset: datasetTicket.dataset,
      events: [],
      items: [],
    };
    datasetTicket.linkedId = elementTicket.id;
    tickets.push(elementTicket);
  }

  if (elementTicket) {
    elementTicket.revision += 1;
    const revision = elementTicket.revision;
    elementTicket.dataset = { ...datasetTicket.dataset };
    const wanted = elements.map(({ elementId }) => elementId);
    if (elementTicket.cancelledAt && elements.length > 0) elementTicket.cancelledAt = null;

    for (const item of activeItems(elementTicket).filter(({ elementId }) => !wanted.includes(elementId))) {
      item.deletedAt = at; // AP-22
      item.deletedBy = person;
      summary.push(`deleted ${item.name}`);
    }
    for (const element of elements) {
      const { elementId, changed, ...fields } = element;
      const item = activeItems(elementTicket).find((candidate) => candidate.elementId === elementId);
      if (!item) {
        elementTicket.items.push({
          id: `${elementTicket.id}-${elementTicket.items.length + 1}`,
          elementId,
          ...fields,
          decisions: firstDecisions(person, fields, at),
          changedInRevision: revision,
          addedInRevision: revision,
        });
        summary.push(`added ${fields.name}`);
        continue;
      }
      const wasStopped = stopped(item);
      Object.assign(item, fields);
      if (changed) {
        item.changedInRevision = revision;
        summary.push(`changed ${fields.name}`);
      }
      if (changed || wasStopped) restart(item);
    }
    if (activeItems(elementTicket).length === 0 && !elementTicket.cancelledAt) {
      elementTicket.cancelledAt = at; // AP-24
      elementTicket.events.push({ at, by: 'GAMMA', text: 'cancelled this ticket, because it has no data elements left' });
    }
  }

  // Repository data elements added or taken out, for the history.
  const before = datasetTicket.datasetElements.filter(({ itemId }) => !itemId);
  const afterIds = existingElements.map(({ id }) => id);
  existingElements
    .filter(({ id }) => !before.some(({ elementId }) => elementId === id))
    .forEach(({ name: elementName }) => summary.push(`added ${elementName} from the repository`));
  before
    .filter(({ elementId }) => !afterIds.includes(elementId))
    .forEach(({ name: elementName }) => summary.push(`took ${elementName} out of the dataset`));

  datasetTicket.datasetElements = [
    ...existingElements.map(({ id, name: elementName }) => ({ name: elementName, elementId: id })),
    ...(elementTicket && !elementTicket.cancelledAt ? activeItems(elementTicket) : []).map(({ id, name: elementName }) => ({
      name: elementName,
      itemId: id,
    })),
  ];

  const told = summary.length ? `: ${listOfNames(summary)}` : ' without changes';
  for (const each of [datasetTicket, elementTicket].filter(Boolean)) {
    each.events.push({
      at,
      by: person,
      text: each.revision === 1 ? `opened this ticket while resubmitting ${datasetTicket.id}` : `resubmitted this ticket as revision ${each.revision}${told}`,
    });
  }
  return { ids: [datasetTicket.id, elementTicket?.id].filter(Boolean), revision: datasetTicket.revision };
}

/**
 * Opens the tickets for a finished Add Metadata form (AP-1 to AP-4): one for the dataset, and one for its new
 * data elements if there are any. A division's steward step is approved automatically when its steward submits
 * (AP-13, AP-14). `dataset` is { name, division, steward, owner }, each of `newElements` the same plus the `elementId`
 * Business Metadata saved it under, and each of `existingElements` is { id, name }. Returns the ticket ids.
 * An edit of a repository dataset (PRD 6.2) passes `type: 'Edit'` and the repository dataset's id as `dataset.editOf`.
 */
export async function createSubmissionTickets({ type = 'Submission', submittedBy, submittedByDivision, dataset, existingElements, newElements }) {
  await sync();
  const at = new Date().toISOString();
  const common = {
    type,
    submittedBy,
    submittedByDivision,
    submittedAt: at,
    revision: 1,
    specialist: null,
    dataset: { id: dataset.id, name: dataset.name, division: dataset.division, ...(dataset.editOf && { editOf: dataset.editOf }) },
    events: [],
  };

  const datasetTicket = { ...nextTicketId('dataset'), kind: 'dataset', ...common };
  const elementTicket = newElements.length > 0 ? { ...nextTicketId('data_element'), kind: 'data_element', ...common } : null;

  const elementItems = newElements.map((element, index) => ({
    id: `${elementTicket.id}-${index + 1}`,
    ...element,
    decisions: firstDecisions(submittedBy, element, at),
  }));

  Object.assign(datasetTicket, {
    linkedId: elementTicket?.id ?? null,
    datasetElements: [
      ...existingElements.map(({ id, name }) => ({ name, elementId: id })),
      ...elementItems.map(({ name, id }) => ({ name, itemId: id })),
    ],
    items: [
      // The dataset's own id is the ticket's `dataset.id`; the item is numbered like any other.
      { name: dataset.name, division: dataset.division, steward: dataset.steward, owner: dataset.owner, id: `${datasetTicket.id}-1`, decisions: firstDecisions(submittedBy, dataset, at) },
    ],
  });
  tickets.push(datasetTicket);

  if (elementTicket) {
    Object.assign(elementTicket, { linkedId: datasetTicket.id, items: elementItems });
    tickets.push(elementTicket);
  }

  return [datasetTicket.id, elementTicket?.id].filter(Boolean);
}

/**
 * Opens an Edit ticket for a change to a repository data element (PRD 6.2). It has no dataset: its one item is the
 * proposed version, `element` { elementId, editOf, name, division, steward, owner }, where `elementId` is the version
 * Business Metadata saved and `editOf` the repository data element. It goes through the same steps as a new data
 * element (AP-5 to AP-16). Returns the ticket id.
 */
export async function createElementEditTicket({ submittedBy, submittedByDivision, element }) {
  await sync();
  const at = new Date().toISOString();
  const ticket = {
    ...nextTicketId('data_element'),
    kind: 'data_element',
    type: 'Edit',
    submittedBy,
    submittedByDivision,
    submittedAt: at,
    revision: 1,
    linkedId: null,
    specialist: null,
    dataset: null,
    events: [],
  };
  ticket.items = [{ id: `${ticket.id}-1`, ...element, decisions: firstDecisions(submittedBy, element, at) }];
  tickets.push(ticket);
  return ticket.id;
}

/**
 * Resubmits an edited data element Edit ticket (AP-38). `element` is { name, division, steward, owner, changed }. A
 * change, a rejection or a retraction starts it again from the steward. Returns { ids, revision }.
 */
export async function resubmitElementEditTicket({ ticketId, element }, person) {
  await sync();
  const ticket = findTicket(ticketId);
  if (!ticket || !canEdit(ticket, person) || ticket.archivedAt || !editOf(ticket) || ticket.dataset) {
    throw new Error("You can't edit this ticket. Reload it to see where it is.");
  }
  const at = new Date().toISOString();
  const item = activeItems(ticket)[0];
  const { changed, ...fields } = element;
  const wasStopped = ['rejected', 'retracted'].includes(progressOf(item).status);
  ticket.revision += 1;
  Object.assign(item, fields);
  if (changed) item.changedInRevision = ticket.revision;
  if (changed || wasStopped) {
    item.pastDecisions = [...(item.pastDecisions ?? []), ...item.decisions];
    item.decisions = firstDecisions(person, item, at);
  }
  ticket.events.push({
    at,
    by: person,
    text: `resubmitted this ticket as revision ${ticket.revision}${changed ? `: changed ${item.name}` : ' without changes'}`,
  });
  return { ids: [ticket.id], revision: ticket.revision };
}

/**
 * Repository datasets and data elements with an edit still open, so nobody starts a second one (PRD 6.2):
 * { [repository id]: ticket id }. An edit stays open until it is approved, archived or cancelled.
 */
export async function getOpenEdits() {
  await sync();
  return Object.fromEntries(
    openTickets()
      .map((ticket) => [editOf(ticket), ticket.id])
      .filter(([edit]) => edit)
      .map(([edit, id]) => [edit.of, id])
  );
}
