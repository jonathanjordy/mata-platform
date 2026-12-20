import 'server-only';
import { lockFor, query, transaction } from '@/lib/db';
import { getMetadataSpecialists } from '@/modules/admin';

// The Approvals module's public functions: the only way the rest of the app gets its data.
// The rules are in section 7 of docs/PRD.md; comments name them as AP-1, AP-2 and so on.

// Tickets live in PostgreSQL (docs/ERD.md, Approvals). Each function loads them into the shape the rules below work
// on: a ticket with its items, each item with the decisions it holds now and those an earlier revision threw away.
// A change is written as rows, then every ticket's stored status is worked out again from them.
//
// Approvals writes only its own tables. It reads the Business Metadata submissions it approves, for their names and
// the record an edit changes, and users and divisions for names. Business Metadata writes the submissions, then
// passes its transaction to the function here that opens or resubmits their tickets, so both are saved together.

// Business Metadata and Approvals changes wait for each other, so a ticket number or "no other edit is waiting" holds.
const LOCK = 'mata.metadata';

// The metadata specialist council comes from the Admin module, as user ids, loaded with the tickets so a change in
// the Admin Panel applies at once.
//
// People are passed in by user id (`person`), as text. Tickets carry names to show and ids to compare: a person's
// name can change (AD-7), their id can't.
let metadataSpecialists = [];

const STAGES = ['steward', 'owner', 'specialist'];
const ROLE = { steward: 'data_steward', owner: 'data_owner', specialist: 'metadata_specialist' };
const STAGE = { data_steward: 'steward', data_owner: 'owner', metadata_specialist: 'specialist' };
const KIND_CODE = { dataset: 'DS', data_element: 'DE' };

const text = (id) => (id == null ? null : String(id));
const iso = (date) => (date ? new Date(date).toISOString() : null);
const sameId = (a, b) => a != null && b != null && String(a) === String(b);

/** A ticket's ID as people know it, such as DG-DS-12: worked out from its kind and number (docs/ERD.md). */
const codeOf = (kind, number) => `DG-${KIND_CODE[kind]}-${number}`;

const findTicket = (tickets, id) => tickets.find((ticket) => ticket.id === id);
const linkedOf = (ticket) => ticket.linked ?? null;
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

/** Whether every item of a ticket is approved at every step. */
const itemsApproved = (ticket) => activeItems(ticket).every((item) => progressOf(item).status === 'approved');

/**
 * AP-12, AP-28: a data element ticket whose items are all approved waits for its dataset ticket, and is published with
 * it, so a dataset that is rejected never leaves its new data elements in the repository. A data element edit has no
 * dataset, so it never waits.
 */
const waitsForDataset = (ticket) => {
  if (ticket.kind !== 'data_element' || ticket.archivedAt || ticket.cancelledAt || !itemsApproved(ticket)) return false;
  const dataset = linkedOf(ticket);
  return Boolean(dataset) && !itemsApproved(dataset);
};

/**
 * AP-19, AP-24, AP-30, AP-32: one short status for the list. A data element ticket waiting for its dataset (AP-12) is
 * 'waiting': it isn't concluded, and the list labels it Waiting for dataset approval.
 */
const statusOf = (ticket) => {
  if (ticket.archivedAt) return 'archived';
  if (ticket.cancelledAt) return 'cancelled';
  const progress = activeItems(ticket).map(progressOf);
  if (progress.some(({ status }) => status === 'rejected')) return 'rejected';
  if (progress.some(({ status }) => status === 'retracted')) return 'retracted';
  if (progress.every(({ status }) => status === 'approved')) return waitsForDataset(ticket) ? 'waiting' : 'approved';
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

/**
 * AP-12: a dataset is approved only after its data elements are. Their ticket stays waiting for the dataset until
 * then, so what counts is its items.
 */
const elementsApproved = (ticket) => {
  const linked = ticket.kind === 'dataset' ? linkedOf(ticket) : null;
  return isOut(linked) || itemsApproved(linked);
};

const isSpecialist = (person) => metadataSpecialists.includes(text(person));

/**
 * AP-16: a metadata specialist can't take a ticket they submitted, unless they are the only one on the council. One
 * they took while alone stays theirs when someone joins, since nobody else could finish it (AP-11).
 */
const mayReview = (ticket, person) =>
  !sameId(person, ticket.submitterId) || metadataSpecialists.length === 1 || sameId(ticket.specialistId, person);

/** Whether `person` may decide on `item` now. */
const canDecide = (ticket, item, person) => {
  const { status, stage } = progressOf(item);
  // AP-30, AP-32: nobody decides on a retracted or archived ticket.
  if (ticket.cancelledAt || ticket.archivedAt || item.deletedAt || status !== 'waiting') return false;
  if (stage === 'steward') return sameId(person, item.stewardId);
  if (stage === 'owner') return sameId(person, item.ownerId);
  return (
    isSpecialist(person) &&
    mayReview(ticket, person) &&
    specialistOpen(ticket) &&
    (!ticket.specialistId || sameId(ticket.specialistId, person)) // AP-11
  );
};

const canApprove = (ticket, item, person) =>
  canDecide(ticket, item, person) && (progressOf(item).stage !== 'specialist' || elementsApproved(ticket));

const isSubmitterOf = (ticket, person) => sameId(person, ticket.submitterId);

/**
 * AP-30: the submitter takes back a ticket that is waiting. A data element ticket waiting for its dataset has nothing
 * left to retract: the submitter retracts the dataset ticket instead (AP-12).
 */
const canRetract = (ticket, person) => isSubmitterOf(ticket, person) && statusOf(ticket) === 'waiting' && !waitsForDataset(ticket);

/** A ticket that stopped and waits for its submitter: rejected or retracted. */
const isStopped = (ticket) => ['rejected', 'retracted'].includes(statusOf(ticket));

/**
 * AP-21, AP-22, AP-31: the submitter edits a rejected or retracted ticket; a waiting one is retracted first. Changes
 * such as deleting a data element happen while editing. A data element ticket waiting for its dataset can be edited
 * when its dataset ticket can, because Edit opens the whole submission from either one (AP-12, AP-34).
 */
const canEdit = (ticket, person) =>
  isSubmitterOf(ticket, person) && (isStopped(ticket) || (waitsForDataset(ticket) && isStopped(linkedOf(ticket))));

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

/**
 * PRD AP-51: whether a platform administrator added what the ticket covers by hand. Nothing stores it: the submitter
 * is also the metadata specialist who approved it, at the very moment it was submitted. A council's only member can
 * approve their own submission too (AP-16), but always after sending it.
 */
const isManualEntry = (ticket) =>
  activeItems(ticket).some((item) => {
    const final = decisionOf(item, 'specialist');
    return sameId(final?.byId, ticket.submitterId) && final.at === ticket.submittedAt;
  });

const listOfNames = (names) =>
  names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

/** AP-25, AP-27: everything that happened, newest first. Decisions made together are one entry. */
const timelineOf = (ticket) => {
  // AP-51: nobody decided anything, so the history doesn't list approvals.
  if (isManualEntry(ticket)) {
    return [{ at: ticket.submittedAt, by: ticket.submittedBy, text: 'added this in Manual Entry, without sending it for approval' }];
  }

  const groups = new Map();
  for (const item of ticket.items) {
    for (const decision of [...item.pastDecisions, ...item.decisions]) {
      const key = [decision.by, decision.at, decision.stage, decision.decision, decision.reason].join('|');
      if (!groups.has(key)) groups.set(key, { ...decision, division: item.division, names: [] });
      groups.get(key).names.push(item.name);
    }
  }

  // A retraction is told once, as the ticket's own event, not per item.
  const decisions = [...groups.values()].filter(({ decision }) => decision !== 'retracted').map(({ by, at, stage, decision, reason, automatic, skipped, division, names }) => {
    if (skipped) {
      return { at, by: 'Mata', text: `skipped the data ${stage} step for ${listOfNames(names)}, because ${division} has no data ${stage}` };
    }
    return automatic
      ? {
          at,
          by: 'Mata',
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
  type: isManualEntry(ticket) ? 'Manual Entry' : ticket.type,
  // A data element edit has no dataset: the list shows the data element's name instead.
  datasetName: ticket.dataset?.name ?? null,
  elementName: ticket.dataset ? null : (ticket.items[0]?.name ?? null),
  itemCount: activeItems(ticket).length,
  submittedBy: ticket.submittedBy,
  submittedByDivision: ticket.submittedByDivision,
  submittedAt: ticket.submittedAt,
  status: statusOf(ticket),
  waitingForDataset: waitsForDataset(ticket), // AP-12: shown as Waiting for dataset approval
  linkedId: ticket.linkedId,
});

const newestFirst = (a, b) => b.submittedAt.localeCompare(a.submittedAt) || b.number - a.number || a.kind.localeCompare(b.kind);

/** Tickets that can still change: not cancelled, archived or concluded. */
const openTickets = (tickets) =>
  tickets.filter((ticket) => !ticket.cancelledAt && !ticket.archivedAt && statusOf(ticket) !== 'approved');

/**
 * When an approved ticket was approved: its last metadata specialist decision. A data element ticket that had a dataset
 * was approved with it (AP-12), so its dataset's decisions count too.
 */
const approvedAtOf = (ticket) =>
  [ticket, ...(ticket.kind === 'data_element' && linkedOf(ticket) ? [linkedOf(ticket)] : [])]
    .flatMap(activeItems)
    .map((item) => decisionOf(item, 'specialist')?.at)
    .filter(Boolean)
    .sort()
    .at(-1) ?? null;

// ---------- Loading ----------

/**
 * Which decisions an item holds now. Its branch starts again from the steward when it is changed in a resubmission
 * (`changed_in_revision`) and when it was rejected or retracted before one (AP-21, AP-38); decisions from before that
 * stay in the history, as `pastDecisions`.
 */
const splitDecisions = (decisions, ticketRevision, changedInRevision) => {
  const stopped = decisions
    .filter(({ decision, revision }) => decision !== 'approved' && revision < ticketRevision)
    .map(({ revision }) => revision + 1);
  const from = Math.max(changedInRevision, ...stopped);
  return {
    decisions: decisions.filter(({ revision }) => revision >= from),
    pastDecisions: decisions.filter(({ revision }) => revision < from),
  };
};

/** Every ticket, in the shape the rules above use. `db` is a transaction, or `{ query }` to read outside one. */
async function loadTickets(db) {
  metadataSpecialists = await getMetadataSpecialists();

  const ticketRows = await db.query(
    `SELECT t.*, u.name AS submitted_by, d.name AS submitted_by_division
       FROM approval_tickets t
       JOIN users u ON u.id = t.submitted_by_id
       LEFT JOIN divisions d ON d.id = t.submitted_by_division_id
      ORDER BY t.id`,
  );
  const stepRows = await db.query(
    `SELECT s.*, u.name AS user_name, d.name AS division
       FROM approval_steps s LEFT JOIN users u ON u.id = s.user_id LEFT JOIN divisions d ON d.id = s.division_id
      ORDER BY s.id`,
  );
  const decisionRows = await db.query(
    `SELECT a.*, s.role, u.name AS decided_by
       FROM approval_decisions a JOIN approval_steps s ON s.id = a.step_id LEFT JOIN users u ON u.id = a.decided_by_id
      ORDER BY a.decided_at, a.revision`,
  );
  // An item is a submission Business Metadata keeps: its name, and the repository record it changes or became, with
  // that record's name and whether it was deleted since (PRD AP-54: a deleted record keeps its row).
  const itemRows = await db.query(
    `SELECT i.*, d.name AS division, u.name AS deleted_by,
            coalesce(ds.title, des.name) AS name, coalesce(ds.dataset_id, des.data_element_id) AS record_id,
            coalesce(rd.title, re.name) AS record_name, coalesce(rd.status, re.status) = 'deleted' AS record_deleted
       FROM approval_items i
       JOIN divisions d ON d.id = i.division_id
       LEFT JOIN users u ON u.id = i.deleted_by_id
       LEFT JOIN dataset_submissions ds ON i.subject_type = 'dataset_submission' AND ds.id = i.subject_submission_id
       LEFT JOIN data_element_submissions des ON i.subject_type = 'data_element_submission' AND des.id = i.subject_submission_id
       LEFT JOIN datasets rd ON rd.id = ds.dataset_id
       LEFT JOIN data_elements re ON re.id = des.data_element_id
      ORDER BY i.id`,
  );
  const eventRows = await db.query(
    `SELECT e.*, a.name AS actor, f.name AS from_name, t.name AS to_name
       FROM approval_events e
       LEFT JOIN users a ON a.id = e.actor_id
       LEFT JOIN users f ON f.id = e.from_user_id
       LEFT JOIN users t ON t.id = e.to_user_id
      ORDER BY e.happened_at, e.id`,
  );
  // AP-3: the data elements of each submitted dataset, in order: picked from the repository, or new. A deleted data
  // element keeps its row, with status deleted (AP-54), so it is still named.
  const linkRows = await db.query(
    `SELECT l.*, de.name AS element_name, de.status = 'deleted' AS element_deleted,
            des.name AS submission_name, des.data_element_id AS became_id, became.status = 'deleted' AS became_deleted
       FROM dataset_submission_data_elements l
       LEFT JOIN data_elements de ON de.id = l.data_element_id
       LEFT JOIN data_element_submissions des ON des.id = l.data_element_submission_id
       LEFT JOIN data_elements became ON became.id = des.data_element_id
      ORDER BY l.dataset_submission_id, l.position`,
  );

  const tickets = ticketRows.map((row) => ({
    dbId: row.id,
    id: codeOf(row.kind, row.number),
    kind: row.kind,
    number: row.number,
    type: row.type,
    submittedBy: row.submitted_by,
    submitterId: text(row.submitted_by_id),
    submittedByDivision: row.submitted_by_division, // The division they were in when they sent it (AP-50)
    submitterDivisionId: row.submitted_by_division_id,
    submittedAt: iso(row.submitted_at),
    revision: row.revision,
    storedStatus: row.status,
    decidedAt: iso(row.decided_at),
    archivedAt: iso(row.archived_at),
    cancelledAt: null,
    linkedDbId: row.linked_ticket_id,
    specialist: null,
    specialistId: null,
    steps: [],
    items: [],
    events: [],
    dataset: null,
  }));
  const ticketsById = new Map(tickets.map((ticket) => [ticket.dbId, ticket]));
  for (const ticket of tickets) {
    ticket.linked = ticketsById.get(ticket.linkedDbId) ?? null;
    ticket.linkedId = ticket.linked?.id ?? null;
  }

  for (const row of stepRows) {
    const ticket = ticketsById.get(row.ticket_id);
    const step = { id: row.id, stage: STAGE[row.role], divisionId: row.division_id, division: row.division, userId: text(row.user_id), user: row.user_name };
    ticket.steps.push(step);
    if (step.stage === 'specialist') Object.assign(ticket, { specialist: step.user, specialistId: step.userId });
  }
  const stepOf = (ticket, stage, divisionId) =>
    ticket.steps.find((step) => step.stage === stage && (stage === 'specialist' || step.divisionId === divisionId));

  const decisionsByItem = new Map();
  for (const row of decisionRows) {
    if (!decisionsByItem.has(row.item_id)) decisionsByItem.set(row.item_id, []);
    decisionsByItem.get(row.item_id).push({
      stage: STAGE[row.role],
      decision: row.decision,
      by: row.decided_by,
      byId: text(row.decided_by_id),
      at: iso(row.decided_at),
      revision: row.revision,
      ...(row.reason && { reason: row.reason }),
      ...(row.is_automatic && { automatic: true }),
      ...(row.is_skipped && { skipped: true }),
    });
  }

  const itemsById = new Map();
  for (const row of itemRows) {
    const ticket = ticketsById.get(row.ticket_id);
    const item = {
      id: text(row.id),
      dbId: row.id,
      ticket,
      subjectType: row.subject_type,
      subjectId: row.subject_submission_id,
      // The submitted data element, as Business Metadata keeps it, for a data element ticket.
      ...(ticket.kind === 'data_element' && { elementId: text(row.subject_submission_id) }),
      recordId: text(row.record_id),
      name: row.name,
      division: row.division,
      divisionId: row.division_id,
      steward: stepOf(ticket, 'steward', row.division_id)?.user ?? null,
      stewardId: stepOf(ticket, 'steward', row.division_id)?.userId ?? null,
      owner: stepOf(ticket, 'owner', row.division_id)?.user ?? null,
      ownerId: stepOf(ticket, 'owner', row.division_id)?.userId ?? null,
      changedInRevision: row.changed_in_revision,
      addedInRevision: row.is_added ? row.changed_in_revision : null,
      deletedAt: iso(row.deleted_at),
      deletedBy: row.deleted_by,
      ...(row.record_deleted && { recordDeleted: row.record_name }), // The repository record it became or changes
      ...splitDecisions(decisionsByItem.get(row.id) ?? [], ticket.revision, row.changed_in_revision),
    };
    // A data element Edit ticket's one item names the repository data element it changes (PRD 6.2).
    if (ticket.kind === 'data_element' && ticket.type === 'Edit' && !ticket.linkedDbId) item.editOf = item.recordId;
    ticket.items.push(item);
    itemsById.set(row.id, item);
  }

  // The dataset a ticket is about: its own item for a dataset ticket, the linked dataset ticket's for a data element one.
  for (const ticket of tickets.filter(({ kind }) => kind === 'dataset')) {
    const [item] = ticket.items;
    if (!item) continue;
    ticket.dataset = {
      id: text(item.subjectId),
      name: item.name,
      division: item.division,
      ...(ticket.type === 'Edit' && item.recordId && { editOf: item.recordId }),
    };
  }
  for (const ticket of tickets.filter(({ kind }) => kind === 'data_element')) ticket.dataset = ticket.linked?.dataset ?? null;

  // AP-3: a dataset ticket lists every data element in the dataset. One from the repository has its `elementId`; a new
  // one points at its item in the linked ticket, or, once that is gone, at the data element it became.
  const linksBySubmission = new Map();
  for (const row of linkRows) {
    if (!linksBySubmission.has(row.dataset_submission_id)) linksBySubmission.set(row.dataset_submission_id, []);
    linksBySubmission.get(row.dataset_submission_id).push(row);
  }
  for (const ticket of tickets.filter(({ kind, dataset }) => kind === 'dataset' && dataset)) {
    ticket.datasetElements = (linksBySubmission.get(ticket.items[0].subjectId) ?? []).map((row) => {
      // `deleted`: the repository data element was deleted for good since (AP-54), so there is no page to open.
      if (row.data_element_id) {
        return { name: row.element_name, elementId: text(row.data_element_id), ...(row.element_deleted && { deleted: true }) };
      }
      const item = ticket.linked?.items.find((candidate) => candidate.subjectId === row.data_element_submission_id);
      if (item) return { name: item.name, itemId: item.id };
      return { name: row.submission_name, elementId: text(row.became_id), ...(row.became_deleted && { deleted: true }) };
    });
  }

  // Names of repository data elements a resubmission added or took out, for the history.
  const elementIds = eventRows.flatMap(({ changes }) => [...(changes?.added_from_repository ?? []), ...(changes?.taken_out ?? [])]);
  const elementNames = new Map(
    elementIds.length
      ? (
          await db.query(
            'SELECT id, name FROM data_elements WHERE id = ANY($1::int[])',
            [elementIds],
          )
        ).map(({ id, name }) => [id, name])
      : [],
  );
  for (const row of eventRows) {
    const ticket = ticketsById.get(row.ticket_id);
    const at = iso(row.happened_at);
    if (row.event === 'cancelled') ticket.cancelledAt = at;
    ticket.events.push({ at, by: row.actor ?? 'Mata', text: eventText(row, ticket, { ticketsById, itemsById, elementNames }) });
  }
  for (const ticket of tickets) {
    if (ticket.storedStatus === 'cancelled') ticket.cancelledAt ??= ticket.decidedAt ?? ticket.submittedAt;
    else ticket.cancelledAt = null;
  }

  return tickets;
}

/** The sentence a ticket's history shows for an event (docs/ERD.md, Ticket history). The table holds no text. */
function eventText(row, ticket, { ticketsById, itemsById, elementNames }) {
  const other = ticketsById.get(row.other_ticket_id)?.id;
  const itemName = (id) => itemsById.get(id)?.name ?? 'a data element';
  switch (row.event) {
    case 'taken':
      return other ? `took this ticket and ${other}` : 'took this ticket';
    case 'retracted':
      return other ? `retracted this ticket and ${other}` : 'retracted this ticket';
    case 'archived':
      return other ? `archived this ticket and ${other}` : 'archived this ticket';
    case 'released':
      return `released this ticket from ${row.from_name}, who left the metadata specialist council`;
    case 'steps_handed_over': {
      const step = ticket.steps.find(({ id }) => id === row.step_id);
      const names = ticket.items.filter((item) => !item.deletedAt && item.divisionId === step?.divisionId).map(({ name }) => name);
      const title = step?.stage === 'owner' ? 'data owner' : 'data steward';
      return `made ${row.to_name} the ${title} of ${step?.division}, so ${listOfNames(names)} now waits for ${row.to_name} instead of ${row.from_name}`;
    }
    case 'resubmitted': {
      const changes = row.changes ?? {};
      const told = [
        ...(changes.changed ?? []).map((id) =>
          itemsById.get(id)?.ticket.kind === 'dataset' ? `changed the dataset ${itemName(id)}` : `changed ${itemName(id)}`,
        ),
        ...(changes.deleted ?? []).map((id) => `deleted ${itemName(id)}`),
        ...(changes.added ?? []).map((id) => `added ${itemName(id)}`),
        ...(changes.added_from_repository ?? []).map((id) => `added ${elementNames.get(id)} from the repository`),
        ...(changes.taken_out ?? []).map((id) => `took ${elementNames.get(id)} out of the dataset`),
      ];
      return `resubmitted this ticket as revision ${row.revision}${told.length ? `: ${listOfNames(told)}` : ' without changes'}`;
    }
    case 'opened_on_resubmit':
      return `opened this ticket while resubmitting ${other}`;
    case 'item_deleted':
      return `deleted ${itemName(row.item_id)}`;
    case 'item_removed_from_dataset':
      return `removed ${itemName(row.item_id)} from the dataset`;
    case 'cancelled':
      return 'cancelled this ticket, because it has no data elements left';
    default:
      return row.event;
  }
}

/** Reads every ticket outside a transaction. */
const readTickets = () => loadTickets({ query });

// ---------- Writing ----------

/** The database id of a user passed in as text. */
const userIdOf = (person) => {
  const id = Number(person);
  if (!Number.isInteger(id) || id <= 0) throw new Error('Sign in first.');
  return id;
};

const addDecision = (db, { stepId, itemId, revision, decision, at, byId = null, automatic = false, skipped = false, reason = null }) =>
  db.query(
    `INSERT INTO approval_decisions (step_id, item_id, revision, decision, is_automatic, is_skipped, reason, decided_by_id, decided_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [stepId, itemId, revision, decision, automatic, skipped, reason, byId, at],
  );

/** Adds a history row to a ticket (docs/ERD.md, Ticket history), at the revision it has now. */
const addEvent = (db, { ticketId, revision, event, at, actorId = null, otherTicketId = null, itemId = null, stepId = null, fromUserId = null, toUserId = null, changes = null }) =>
  db.query(
    `INSERT INTO approval_events (ticket_id, revision, event, actor_id, happened_at, other_ticket_id, item_id, step_id, from_user_id, to_user_id, changes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [ticketId, revision, event, actorId, at, otherTicketId, itemId, stepId, fromUserId, toUserId, changes && JSON.stringify(changes)],
  );

/** The division a user is in now, or null: what a ticket they send keeps (AP-50). */
const divisionOf = async (db, userId) => (await db.query('SELECT division_id FROM users WHERE id = $1', [userId]))[0]?.division_id ?? null;

/** Opens a ticket of `kind`, numbered after the last one of its kind. */
const addTicket = async (db, { kind, type, submitterId, submitterDivisionId, at }) => {
  const [{ number }] = await db.query('SELECT coalesce(max(number), 0) + 1 AS number FROM approval_tickets WHERE kind = $1', [kind]);
  const [{ id }] = await db.query(
    `INSERT INTO approval_tickets (kind, number, type, submitted_by_id, submitted_by_division_id, submitted_at)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [kind, number, type, submitterId, submitterDivisionId, at],
  );
  return { dbId: id, id: codeOf(kind, number) };
};

const addSpecialistStep = async (db, ticketId, userId = null) =>
  (await db.query(`INSERT INTO approval_steps (ticket_id, role, user_id) VALUES ($1, 'metadata_specialist', $2) RETURNING id`, [ticketId, userId]))[0].id;

/**
 * The steward and owner steps of a division's branch on a ticket, added if the ticket has none for it yet, and given
 * to whoever holds the role now (`approvers` is { divisionId, stewardId, ownerId }, either id may be null). Returns
 * their ids: { steward, owner }.
 */
const branchSteps = async (db, ticketId, { divisionId, stewardId, ownerId }) => {
  const ids = {};
  for (const [stage, userId] of [['steward', stewardId], ['owner', ownerId]]) {
    const [found] = await db.query('SELECT id FROM approval_steps WHERE ticket_id = $1 AND role = $2 AND division_id = $3', [ticketId, ROLE[stage], divisionId]);
    if (found) {
      await db.query('UPDATE approval_steps SET user_id = $2 WHERE id = $1', [found.id, userId ?? null]);
      ids[stage] = found.id;
    } else {
      ids[stage] = (
        await db.query('INSERT INTO approval_steps (ticket_id, role, division_id, user_id) VALUES ($1, $2, $3, $4) RETURNING id', [ticketId, ROLE[stage], divisionId, userId ?? null])
      )[0].id;
    }
  }
  return ids;
};

/**
 * The decisions an item starts with, at `revision`. AP-13, AP-14: a division's steward step is approved automatically
 * when its steward submits. A division without a data steward or data owner skips that step, so the item goes on to
 * the next one, and to the metadata specialist when it has neither (PRD AP-48).
 */
const startItem = async (db, { itemId, steps, revision, approvers, submitterId, at }) => {
  if (!approvers.stewardId) await addDecision(db, { stepId: steps.steward, itemId, revision, decision: 'approved', at, skipped: true });
  else if (sameId(approvers.stewardId, submitterId)) {
    await addDecision(db, { stepId: steps.steward, itemId, revision, decision: 'approved', at, byId: submitterId, automatic: true });
  }
  if (!approvers.ownerId) await addDecision(db, { stepId: steps.owner, itemId, revision, decision: 'approved', at, skipped: true });
};

/** Adds an item to a ticket, with its branch's steps, and starts it. Returns its id. */
const addItem = async (db, ticketId, { subjectType, subjectId, approvers, revision = 1, isAdded = false, submitterId, at }) => {
  const [{ id }] = await db.query(
    `INSERT INTO approval_items (ticket_id, subject_type, subject_submission_id, division_id, changed_in_revision, is_added)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [ticketId, subjectType, subjectId, approvers.divisionId, revision, isAdded],
  );
  const steps = await branchSteps(db, ticketId, approvers);
  await startItem(db, { itemId: id, steps, revision, approvers, submitterId, at });
  return id;
};

/** Points the tickets of one submission at each other. */
const link = (db, a, b) =>
  db.query('UPDATE approval_tickets SET linked_ticket_id = CASE id WHEN $1 THEN $2::int ELSE $1::int END WHERE id IN ($1, $2)', [a, b]);

/**
 * Stores where every ticket, item and step is, worked out from the decisions: what the ticket list filters on. A
 * ticket's `decided_at` is when it was approved, or cancelled.
 */
const saveStatuses = async (db, tickets, at) => {
  const ticketValues = tickets.map((ticket) => {
    const status = statusOf(ticket);
    return [ticket.dbId, status, status === 'approved' ? approvedAtOf(ticket) : status === 'cancelled' ? (ticket.cancelledAt ?? at) : null];
  });
  await db.query(
    `UPDATE approval_tickets t SET status = v.status, decided_at = v.decided_at
       FROM unnest($1::int[], $2::text[], $3::timestamptz[]) AS v (id, status, decided_at)
      WHERE t.id = v.id AND t.status IS DISTINCT FROM v.status`,
    columns(ticketValues, 3),
  );

  const items = tickets.flatMap((ticket) => ticket.items);
  const itemValues = items.map((item) => {
    const { status } = progressOf(item);
    return [item.dbId, status === 'waiting' ? 'pending' : status];
  });
  await db.query(
    `UPDATE approval_items i SET status = v.status FROM unnest($1::int[], $2::text[]) AS v (id, status)
      WHERE i.id = v.id AND i.status IS DISTINCT FROM v.status`,
    columns(itemValues, 2),
  );

  const stepValues = tickets.flatMap((ticket) =>
    ticket.steps.map((step) => {
      const decisions = activeItems(ticket)
        .filter((item) => step.stage === 'specialist' || item.divisionId === step.divisionId)
        .map((item) => decisionOf(item, step.stage));
      const status = decisions.some((decision) => decision?.decision === 'rejected')
        ? 'rejected'
        : decisions.length && decisions.every((decision) => decision?.decision === 'approved')
          ? 'approved'
          : 'pending';
      return [step.id, status];
    }),
  );
  await db.query(
    `UPDATE approval_steps s SET status = v.status FROM unnest($1::int[], $2::text[]) AS v (id, status)
      WHERE s.id = v.id AND s.status IS DISTINCT FROM v.status`,
    columns(stepValues, 2),
  );
};

/** Rows of `width` values as one array per column, for unnest. */
const columns = (rows, width) => Array.from({ length: width }, (_, index) => rows.map((row) => row[index]));

/**
 * Runs a change to tickets in a transaction, or in `outer`, the one a Business Metadata or Admin function opened.
 * `work` gets the transaction and every ticket as it was, and returns what the change gives back. Statuses are stored
 * afresh after.
 */
const change = (work, outer) =>
  transaction(async (db) => {
    await lockFor(db, LOCK);
    const tickets = await loadTickets(db);
    const at = new Date().toISOString();
    const result = await work(db, tickets, at);
    await saveStatuses(db, await loadTickets(db), at);
    return result;
  }, outer);

// ---------- Reading ----------

/**
 * The tickets `person` submitted, the ones waiting for their decision, and the ones they decided, newest first.
 */
export async function getTickets(person) {
  const sorted = (await readTickets()).sort(newestFirst);
  const waiting = sorted.filter((ticket) => activeItems(ticket).some((item) => canDecide(ticket, item, person)));
  const decided = sorted.filter(
    (ticket) =>
      !waiting.includes(ticket) &&
      !isManualEntry(ticket) && // AP-51: theirs, but never a decision asked of them
      ticket.items.some((item) =>
        item.decisions.some((decision) => sameId(decision.byId, person) && !decision.automatic && decision.decision !== 'retracted')
      )
  );

  return {
    outgoing: sorted.filter((ticket) => isSubmitterOf(ticket, person)).map(summaryOf),
    waiting: waiting.map(summaryOf),
    decided: decided.map(summaryOf),
  };
}

/** One ticket as `person` sees it, with what they may do on it, or null if there is none. */
export async function getTicket(id, person) {
  const ticket = findTicket(await readTickets(), id);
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
    // AP-12: whose Approve waits for the data element ticket, so the page can say why instead of hiding it.
    approveAfterElements:
      canDecide(ticket, item, person) && progressOf(item).stage === 'specialist' && !elementsApproved(ticket),
    // AP-39: what approvers should look at again after a resubmission.
    change:
      ticket.revision > 1 && item.changedInRevision === ticket.revision
        ? { kind: item.addedInRevision === ticket.revision ? 'new' : 'changed', revision: ticket.revision }
        : null,
  }));

  // AP-3: a dataset ticket lists every data element in the dataset, the new ones with their approval status.
  const datasetElements = ticket.datasetElements?.map(({ name, elementId, itemId, deleted }) => {
    const item = itemId && linked?.items.find((candidate) => candidate.id === itemId);
    return item
      ? { name, isNew: true, elementId: item.elementId, progress: describeProgress(linked, item) }
      : { name, isNew: false, elementId, ...(deleted && { deleted }) };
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
    isSpecialist: isSpecialist(person),
    // AP-11: another specialist took it, so only they can decide.
    takenByOther: Boolean(ticket.specialistId) && !sameId(ticket.specialistId, person),
    waitingForElements: ticket.kind === 'dataset' && ownersDone && !specialistOpen(ticket),
    needsElementsApproved:
      ticket.kind === 'dataset' && specialistOpen(ticket) && !elementsApproved(ticket) && statusOf(ticket) === 'waiting',
    items,
    // PRD AP-54: names of the repository records this ticket added or changed that were deleted since.
    deletedRecords: activeItems(ticket).map(({ recordDeleted }) => recordDeleted).filter(Boolean),
    datasetElements: datasetElements ?? null,
    branches: branchesOf(ticket),
    specialistStage: specialistStage(ticket),
    linked: linked ? summaryOf(linked) : null,
    timeline: timelineOf(ticket),
  };
}

/**
 * Work that waits on someone, for the Admin Panel's warnings: per division id, how many steps wait for its data
 * steward and data owner (AD-3), and per metadata specialist's user id, how many tickets they took (AD-4).
 */
export async function getOpenWork() {
  const open = openTickets(await readTickets());
  const waiting = {};
  for (const ticket of open) {
    for (const item of activeItems(ticket)) {
      const { status, stage } = progressOf(item);
      if (status !== 'waiting' || stage === 'specialist') continue;
      const division = text(item.divisionId);
      waiting[division] ??= { steward: 0, owner: 0 };
      waiting[division][stage] += 1;
    }
  }
  const taken = {};
  for (const { specialistId } of open.filter((each) => each.specialistId)) taken[specialistId] = (taken[specialistId] ?? 0) + 1;
  return { waiting, taken };
}

/**
 * Who submitted and approved each of the submissions `ids` (Business Metadata's, of `subjectType`), for the governance
 * panel of the records they became: { [id]: { submittedBy, submittedByDivision, submittedAt, steward, owner,
 * specialist, approvedAt } }. A skipped step has nobody; an automatic one is the submitter.
 */
export async function getApprovalHistory(subjectType, ids) {
  const wanted = new Set(ids.map(String));
  const history = {};
  for (const ticket of await readTickets()) {
    for (const item of ticket.items) {
      if (item.subjectType !== subjectType || !wanted.has(String(item.subjectId))) continue;
      const by = (stage) => decisionOf(item, stage)?.by ?? null;
      history[item.subjectId] = {
        submittedBy: ticket.submittedBy,
        submittedByDivision: ticket.submittedByDivision,
        submittedAt: ticket.submittedAt,
        steward: by('steward'),
        owner: by('owner'),
        specialist: by('specialist'),
        approvedAt: approvedAtOf(ticket),
      };
    }
  }
  return history;
}

/**
 * Repository datasets and data elements with an edit still open, so nobody starts a second one (PRD 6.2):
 * { dataset: { [repository id]: ticket id }, data_element: { … } }. Kept apart by kind, because a dataset and a data
 * element can have the same id. An edit stays open until it is approved, archived or cancelled. `db` reads inside a
 * Business Metadata transaction.
 */
export async function getOpenEdits(db) {
  const tickets = db ? await loadTickets(db) : await readTickets();
  const open = { dataset: {}, data_element: {} };
  for (const ticket of openTickets(tickets)) {
    const edit = editOf(ticket);
    if (edit) open[edit.kind][edit.of] = ticket.id;
  }
  return open;
}

/**
 * Repository data elements that a dataset ticket waiting for approval lists, by id: { [data element id]: ticket id }.
 * Approving the ticket links them to its dataset, so they can't be deleted for good until it is concluded (PRD AP-54).
 * `db` reads inside a Business Metadata transaction.
 */
export async function getWaitingPicks(db) {
  const tickets = db ? await loadTickets(db) : await readTickets();
  const picks = {};
  for (const ticket of tickets) {
    if (ticket.kind !== 'dataset' || statusOf(ticket) !== 'waiting') continue;
    for (const { elementId, itemId } of ticket.datasetElements ?? []) if (elementId && !itemId) picks[elementId] ??= ticket.id;
  }
  return picks;
}

/** The two tickets of a submission: { dataset, elements }, either of which may be null. */
const pairOf = (ticket) => {
  const both = [ticket, linkedOf(ticket)].filter(Boolean);
  return { dataset: both.find(({ kind }) => kind === 'dataset') ?? null, elements: both.find(({ kind }) => kind === 'data_element') ?? null };
};

/**
 * What the edit form needs to know about a submission (AP-34, AP-35), or null if `person` can't edit it: both ticket
 * ids, the revision a resubmission becomes, the dataset and its data elements in order, and where each item is.
 * `states` is keyed by 'dataset' and by each new data element's id. `db` reads inside a Business Metadata transaction.
 */
export async function getSubmissionForEdit(ticketId, person, db) {
  const ticket = findTicket(db ? await loadTickets(db) : await readTickets(), ticketId);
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

// ---------- Changing ----------

/**
 * AD-3: the data steward or data owner (`role`: steward or owner) of division `divisionId` changed from user `fromId`
 * to user `toId`. Every step not decided yet moves to the new person, even when they submitted the ticket: they then
 * approve it like any other step. Decisions already made stay with whoever made them. The ticket history says so.
 * Returns the ids of the tickets that changed. `db` is the transaction the Admin module changed the division in.
 */
export async function handOverSteps({ divisionId, role, fromId: from, toId: to }, person, db) {
  return change(async (db, tickets, at) => {
    const [actorId, fromId, toId] = [userIdOf(person), userIdOf(from), userIdOf(to)];
    const moved = [];
    for (const ticket of openTickets(tickets)) {
      const step = ticket.steps.find((each) => each.stage === role && sameId(each.divisionId, divisionId) && sameId(each.userId, fromId));
      const waits = step && activeItems(ticket).some((item) => item.divisionId === step.divisionId && !decisionOf(item, role));
      if (!waits) continue;
      await db.query('UPDATE approval_steps SET user_id = $2 WHERE id = $1', [step.id, toId]);
      await addEvent(db, { ticketId: ticket.dbId, revision: ticket.revision, event: 'steps_handed_over', at, actorId, stepId: step.id, fromUserId: fromId, toUserId: toId });
      moved.push(ticket.id);
    }
    return moved;
  }, db);
}

/**
 * AD-4: user `specialistId` left the metadata specialist council. The tickets they took are released, so any other
 * specialist can take them. Their decisions stay. Returns the ids of the tickets released. `db` is the transaction the
 * Admin module took them off the council in.
 */
export async function releaseTickets(specialistId, person, db) {
  return change(async (db, tickets, at) => {
    const released = openTickets(tickets).filter((ticket) => sameId(ticket.specialistId, specialistId));
    if (!released.length) return [];
    const [actorId, fromId] = [userIdOf(person), userIdOf(specialistId)];
    for (const ticket of released) {
      await db.query(`UPDATE approval_steps SET user_id = NULL WHERE ticket_id = $1 AND role = 'metadata_specialist'`, [ticket.dbId]);
      await addEvent(db, { ticketId: ticket.dbId, revision: ticket.revision, event: 'released', at, actorId, fromUserId: fromId });
    }
    return released.map(({ id }) => id);
  }, db);
}

/**
 * What an approved ticket puts in the repository (AP-28, AP-43), for the Business Metadata module to copy:
 * { kind, approvedAt, records }. Each of `records` is { recordId, editOf }: the submission, and the repository record
 * an edit changes.
 */
const approvedRecords = (ticket) => ({
  kind: ticket.kind,
  approvedAt: approvedAtOf(ticket),
  records:
    ticket.kind === 'dataset'
      ? [{ recordId: ticket.dataset.id, editOf: ticket.dataset.editOf ?? null }]
      : activeItems(ticket).map((item) => ({ recordId: item.elementId, editOf: item.editOf ?? null })),
});

/** The error `decide` gives when the ticket was resubmitted after the approver opened it (AP-31). */
const ticketChanged = () =>
  Object.assign(
    new Error('It was resubmitted after you opened it, so your decision wasn’t saved. Reload to see the latest version.'),
    { code: 'ticket_changed' }
  );

/**
 * `person` approves or rejects some items of a ticket (AP-7). A rejection needs a reason (AP-20). The first
 * specialist decision takes the ticket and its linked one for that specialist (AP-11). `blocked` is { [item id]: why }
 * for items a metadata specialist may not approve, such as a data element whose name is already taken (PRD AP-49).
 * `revision` is the one the approver saw: if the ticket has a newer one, nothing is saved and the error has the code
 * `ticket_changed` (AP-31).
 *
 * The decision that approves a ticket's last item also puts what it approved in the repository, in the same
 * transaction (AP-28, AP-43): `publish(records, db)` is the Business Metadata module's publishApproved, given what
 * approvedRecords describes. If it refuses, the decision isn't saved either.
 */
export async function decide({ ticketId, revision, itemIds, decision, reason, blocked = {} }, person, publish) {
  if (typeof publish !== 'function') throw new Error('decide needs the function that publishes approved tickets.');
  return change(async (db, tickets, at) => {
    const ticket = findTicket(tickets, ticketId);
    if (!ticket) throw new Error('This ticket no longer exists.');
    // AP-31: a decision applies only to the revision the approver saw. A resubmission while they had the ticket open
    // raised it, so they reload first. Checked under the lock, so a resubmission can't slip in before the save.
    if (Number(revision) !== ticket.revision) throw ticketChanged();
    if (!['approved', 'rejected'].includes(decision)) throw new Error('Choose to approve or reject.');
    if (decision === 'rejected' && !reason?.trim()) throw new Error('Write why you are rejecting it.');

    const items = activeItems(ticket).filter((item) => itemIds.includes(item.id));
    if (items.length === 0 || items.length !== itemIds.length) throw new Error('Some of these items are no longer in the ticket.');
    const allowed = decision === 'approved' ? canApprove : canDecide;
    const refused = items.find((item) => !allowed(ticket, item, person));
    if (refused) throw new Error(`You can't decide on ${refused.name} now. Reload the page to see where it is.`);
    const stopped = decision === 'approved' && items.find((item) => progressOf(item).stage === 'specialist' && blocked[item.id]);
    if (stopped) throw new Error(blocked[stopped.id]);

    const personId = userIdOf(person);
    const wasApproved = new Set(tickets.filter((each) => statusOf(each) === 'approved').map(({ id }) => id));
    for (const item of items) {
      const { stage } = progressOf(item);
      if (stage === 'specialist' && !ticket.specialistId) {
        const linked = linkedOf(ticket);
        const takesLinked = linked && !linked.cancelledAt && !linked.specialistId;
        for (const taken of takesLinked ? [ticket, linked] : [ticket]) {
          taken.specialistId = text(personId);
          const other = taken === ticket ? linked : ticket;
          await db.query(`UPDATE approval_steps SET user_id = $2 WHERE ticket_id = $1 AND role = 'metadata_specialist'`, [taken.dbId, personId]);
          await addEvent(db, { ticketId: taken.dbId, revision: taken.revision, event: 'taken', at, actorId: personId, otherTicketId: takesLinked ? other.dbId : null });
        }
      }
      const step = ticket.steps.find((each) => each.stage === stage && (stage === 'specialist' || each.divisionId === item.divisionId));
      await addDecision(db, {
        stepId: step.id,
        itemId: item.dbId,
        revision: ticket.revision,
        decision,
        at,
        byId: personId,
        reason: decision === 'rejected' ? reason.trim() : null,
      });
    }

    // Approving a dataset concludes its data element ticket too, which waited for it (AP-12). Data elements are
    // published first, since the dataset lists them as the repository records they become.
    const after = await loadTickets(db);
    const approvedNow = after
      .filter((each) => statusOf(each) === 'approved' && !wasApproved.has(each.id))
      .sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'data_element' ? -1 : 1));
    for (const each of approvedNow) await publish(approvedRecords(each), db);
  });
}

/**
 * The submitter retracts a waiting ticket (AP-30), and its linked ticket with it when that one is waiting too. It
 * works like a rejection by the submitter: approvals stay for whatever is left unchanged, and what changes starts
 * again from the steward when resubmitted (AP-21). Returns the ids of the tickets retracted.
 */
export async function retractTicket({ ticketId }, person) {
  return change(async (db, tickets, at) => {
    const ticket = findTicket(tickets, ticketId);
    if (!ticket || !canRetract(ticket, person)) throw new Error("You can't retract this ticket. Reload the page to see where it is.");

    const personId = userIdOf(person);
    const linked = linkedOf(ticket);
    // A data element ticket waiting for its dataset has nothing left to retract, so it stays as it is (AP-12).
    const retracted = [ticket, ...(linked && statusOf(linked) === 'waiting' && !waitsForDataset(linked) ? [linked] : [])];
    for (const each of retracted) {
      // Every item still waiting gets the submitter's retraction at the step it reached, like a rejection.
      for (const item of activeItems(each)) {
        const { status, stage } = progressOf(item);
        if (status !== 'waiting') continue;
        const step = each.steps.find((one) => one.stage === stage && (stage === 'specialist' || one.divisionId === item.divisionId));
        await addDecision(db, { stepId: step.id, itemId: item.dbId, revision: each.revision, decision: 'retracted', at, byId: personId });
      }
      const other = retracted.find((candidate) => candidate !== each);
      await addEvent(db, { ticketId: each.dbId, revision: each.revision, event: 'retracted', at, actorId: personId, otherTicketId: other?.dbId ?? null });
    }
    return retracted.map(({ id }) => id);
  });
}

/**
 * The submitter archives a rejected or retracted ticket they don't want to continue (AP-32). Its linked ticket goes
 * with it unless that one is already concluded. Archiving is final. Returns the ids of the tickets archived.
 */
export async function archiveTicket({ ticketId }, person) {
  return change(async (db, tickets, at) => {
    const ticket = findTicket(tickets, ticketId);
    if (!ticket || !canArchive(ticket, person)) throw new Error("You can't archive this ticket. Reload the page to see where it is.");

    const personId = userIdOf(person);
    const linked = linkedOf(ticket);
    const goesToo = linked && ['waiting', 'rejected', 'retracted'].includes(statusOf(linked));
    const archived = [ticket, ...(goesToo ? [linked] : [])];
    for (const each of archived) {
      await db.query('UPDATE approval_tickets SET archived_at = $2 WHERE id = $1', [each.dbId, at]);
      const other = archived.find((candidate) => candidate !== each);
      await addEvent(db, { ticketId: each.dbId, revision: each.revision, event: 'archived', at, actorId: personId, otherTicketId: other?.dbId ?? null });
    }
    return archived.map(({ id }) => id);
  });
}

/**
 * Opens the tickets for a finished Add Metadata form (AP-1 to AP-4): one for the dataset, and one for its new data
 * elements if there are any, linked to each other. Business Metadata has saved the submissions and passes its
 * transaction as `db`. `dataset` is { submissionId, divisionId, stewardId, ownerId }, the approvers of its owner
 * division when it was sent (either may be null, PRD AP-48), and each of `newElements` the same for a new data
 * element. `submittedBy` is the submitter's user id. An edit of a repository dataset (PRD 6.2) passes `type: 'Edit'`.
 * Returns the ticket ids.
 */
export async function createSubmissionTickets({ type = 'Submission', submittedBy, dataset, newElements }, db) {
  return change(async (db, tickets, at) => {
    const submitterId = userIdOf(submittedBy);
    const submitterDivisionId = await divisionOf(db, submitterId);
    const datasetTicket = await addTicket(db, { kind: 'dataset', type, submitterId, submitterDivisionId, at });
    await addItem(db, datasetTicket.dbId, { subjectType: 'dataset_submission', subjectId: dataset.submissionId, approvers: dataset, submitterId, at });
    await addSpecialistStep(db, datasetTicket.dbId);
    if (newElements.length === 0) return [datasetTicket.id];

    const elementTicket = await addTicket(db, { kind: 'data_element', type, submitterId, submitterDivisionId, at });
    for (const element of newElements) {
      await addItem(db, elementTicket.dbId, { subjectType: 'data_element_submission', subjectId: element.submissionId, approvers: element, submitterId, at });
    }
    await addSpecialistStep(db, elementTicket.dbId);
    await link(db, datasetTicket.dbId, elementTicket.dbId);
    return [datasetTicket.id, elementTicket.id];
  }, db);
}

/**
 * Opens tickets that are approved from the start, for what a platform administrator adds by hand (AP-51): the same
 * tickets as createSubmissionTickets, but `submittedBy` is also the one who approved every step, whoever the division's
 * data steward and data owner are, and even when it has none. The caller checks that the person may do this.
 *
 * `work(open)` adds one submission or many, all in the transaction `db`. It calls `open({ submittedBy, dataset,
 * newElements }, publish)` for each, which returns its ticket ids; without a `dataset`, it opens only the data element
 * ticket. `publish(records, db)` is the Business Metadata module's publishApproved, as for `decide`: the records are in
 * the repository when `open` returns. Returns what `work` does.
 */
export async function createApprovedTickets(work, db) {
  return change(async (db, tickets, at) => {
    const openTicket = async (kind, submissions, submitterId, submitterDivisionId) => {
      const ticket = await addTicket(db, { kind, type: 'Submission', submitterId, submitterDivisionId, at });
      const specialist = await addSpecialistStep(db, ticket.dbId, submitterId);
      for (const { submissionId, divisionId } of submissions) {
        const [{ id: itemId }] = await db.query(
          'INSERT INTO approval_items (ticket_id, subject_type, subject_submission_id, division_id) VALUES ($1, $2, $3, $4) RETURNING id',
          [ticket.dbId, `${kind}_submission`, submissionId, divisionId],
        );
        const { steward, owner } = await branchSteps(db, ticket.dbId, { divisionId, stewardId: submitterId, ownerId: submitterId });
        for (const stepId of [steward, owner, specialist]) {
          await addDecision(db, { stepId, itemId, revision: 1, decision: 'approved', at, byId: submitterId });
        }
      }
      return ticket;
    };

    return work(async ({ submittedBy, dataset = null, newElements }, publish) => {
      const submitterId = userIdOf(submittedBy);
      const submitterDivisionId = await divisionOf(db, submitterId);
      const datasetTicket = dataset && (await openTicket('dataset', [dataset], submitterId, submitterDivisionId));
      const elementTicket = newElements.length > 0 ? await openTicket('data_element', newElements, submitterId, submitterDivisionId) : null;
      if (datasetTicket && elementTicket) await link(db, datasetTicket.dbId, elementTicket.dbId);

      // Data elements first: the dataset lists them as the repository records they become (AP-12).
      const recordsOf = (kind, submissions) => ({
        kind,
        approvedAt: at,
        records: submissions.map(({ submissionId }) => ({ recordId: submissionId, editOf: null })),
      });
      if (elementTicket) await publish(recordsOf('data_element', newElements), db);
      if (datasetTicket) await publish(recordsOf('dataset', [dataset]), db);
      return [datasetTicket?.id, elementTicket?.id].filter(Boolean);
    });
  }, db);
}

/**
 * Opens an Edit ticket for a change to a repository data element (PRD 6.2). It has no dataset: its one item is the
 * proposed version, `element` { submissionId, divisionId, stewardId, ownerId }, which Business Metadata saved in the
 * transaction `db`, sent by user `submittedBy`. It goes through the same steps as a new data element (AP-5 to AP-16).
 * Returns the ticket id.
 */
export async function createElementEditTicket({ submittedBy, element }, db) {
  return change(async (db, tickets, at) => {
    const submitterId = userIdOf(submittedBy);
    const ticket = await addTicket(db, { kind: 'data_element', type: 'Edit', submitterId, submitterDivisionId: await divisionOf(db, submitterId), at });
    await addItem(db, ticket.dbId, { subjectType: 'data_element_submission', subjectId: element.submissionId, approvers: element, submitterId, at });
    await addSpecialistStep(db, ticket.dbId);
    return ticket.id;
  }, db);
}

/** Starts an item's branch again from the steward, at `revision`, with whoever approves for its division now. */
const restartItem = async (db, item, ticketId, revision, approvers, submitterId, at) => {
  const steps = await branchSteps(db, ticketId, approvers);
  await startItem(db, { itemId: item.dbId, steps, revision, approvers, submitterId, at });
};

/**
 * Resubmits an edited submission (AP-36, AP-38), in Business Metadata's transaction `db`, which has already saved the
 * changed submissions. `dataset` is { divisionId, stewardId, ownerId, changed }, each of `elements` is a new data
 * element { submissionId, divisionId, stewardId, ownerId, changed }, and `existingElements` are repository ones { id }.
 * New data elements missing from `elements` are deleted (AP-22). Changed, new, rejected and retracted items start
 * again from the steward; the rest keep their approvals. Returns { ids, revision }.
 */
export async function resubmitSubmission({ ticketId, dataset, existingElements, elements }, person, db) {
  return change(async (db, tickets, at) => {
    const ticket = findTicket(tickets, ticketId);
    if (!ticket || !canEdit(ticket, person)) throw new Error("You can't edit this submission. Reload the ticket to see where it is.");
    const pair = pairOf(ticket);
    const datasetTicket = pair.dataset;
    let elementTicket = pair.elements;
    if (!datasetTicket || [datasetTicket, elementTicket].some((each) => each?.archivedAt)) {
      throw new Error("This submission is archived, so it can't be resubmitted.");
    }

    const personId = userIdOf(person);
    const stopped = (item) => ['rejected', 'retracted'].includes(progressOf(item).status);
    const changes = { changed: [], deleted: [], added: [], added_from_repository: [], taken_out: [] };

    // The dataset: its own fields restart it; which data elements it has doesn't (ERD, question 3).
    const revision = datasetTicket.revision + 1;
    await db.query('UPDATE approval_tickets SET revision = $2 WHERE id = $1', [datasetTicket.dbId, revision]);
    const datasetItem = datasetTicket.items[0];
    await db.query(
      'UPDATE approval_items SET division_id = $2, changed_in_revision = CASE WHEN $3 THEN $4 ELSE changed_in_revision END WHERE id = $1',
      [datasetItem.dbId, dataset.divisionId, Boolean(dataset.changed), revision],
    );
    if (dataset.changed) changes.changed.push(datasetItem.dbId);
    if (dataset.changed || stopped(datasetItem)) await restartItem(db, datasetItem, datasetTicket.dbId, revision, dataset, personId, at);
    else await branchSteps(db, datasetTicket.dbId, dataset);

    // The data elements: a ticket is opened for the first new one if the submission had none (AP-36).
    let opened = false;
    if (!elementTicket && elements.length > 0) {
      // It belongs to the same submission, so it keeps the same submitter and division (AP-50).
      const { type, submitterId, submitterDivisionId } = datasetTicket;
      const added = await addTicket(db, { kind: 'data_element', type, submitterId, submitterDivisionId, at });
      const specialistId = datasetTicket.steps.find(({ stage }) => stage === 'specialist')?.userId ?? null;
      await addSpecialistStep(db, added.dbId, specialistId);
      await link(db, datasetTicket.dbId, added.dbId);
      elementTicket = { ...added, revision: 1, items: [], cancelledAt: null };
      opened = true;
    }

    if (elementTicket) {
      const elementRevision = opened ? 1 : elementTicket.revision + 1;
      if (!opened) await db.query('UPDATE approval_tickets SET revision = $2 WHERE id = $1', [elementTicket.dbId, elementRevision]);
      if (elementTicket.cancelledAt && elements.length > 0) {
        await db.query(`UPDATE approval_tickets SET status = 'waiting', decided_at = NULL WHERE id = $1`, [elementTicket.dbId]);
      }
      const wanted = elements.map(({ submissionId }) => String(submissionId));
      const active = activeItems(elementTicket);

      for (const item of active.filter(({ elementId }) => !wanted.includes(elementId))) {
        await db.query('UPDATE approval_items SET deleted_at = $2, deleted_by_id = $3 WHERE id = $1', [item.dbId, at, personId]); // AP-22
        changes.deleted.push(item.dbId);
      }
      for (const element of elements) {
        const item = active.find((candidate) => candidate.elementId === String(element.submissionId));
        if (!item) {
          const id = await addItem(db, elementTicket.dbId, {
            subjectType: 'data_element_submission',
            subjectId: element.submissionId,
            approvers: element,
            revision: elementRevision,
            isAdded: true,
            submitterId: personId,
            at,
          });
          if (!opened) changes.added.push(id);
          continue;
        }
        await db.query(
          'UPDATE approval_items SET division_id = $2, changed_in_revision = CASE WHEN $3 THEN $4 ELSE changed_in_revision END WHERE id = $1',
          [item.dbId, element.divisionId, Boolean(element.changed), elementRevision],
        );
        if (element.changed) changes.changed.push(item.dbId);
        if (element.changed || stopped(item)) await restartItem(db, item, elementTicket.dbId, elementRevision, element, personId, at);
        else await branchSteps(db, elementTicket.dbId, element);
      }
      if (elements.length === 0 && !elementTicket.cancelledAt) {
        await db.query(`UPDATE approval_tickets SET status = 'cancelled', decided_at = $2 WHERE id = $1`, [elementTicket.dbId, at]); // AP-24
        await addEvent(db, { ticketId: elementTicket.dbId, revision: elementRevision, event: 'cancelled', at });
      }
      elementTicket.revision = elementRevision;
    }

    // Repository data elements added or taken out, for the history.
    const before = datasetTicket.datasetElements.filter(({ itemId }) => !itemId).map(({ elementId }) => elementId);
    const after = existingElements.map(({ id }) => String(id));
    changes.added_from_repository = after.filter((id) => !before.includes(id)).map(Number);
    changes.taken_out = before.filter((id) => id && !after.includes(id)).map(Number);

    const told = Object.fromEntries(Object.entries(changes).filter(([, ids]) => ids.length));
    await addEvent(db, { ticketId: datasetTicket.dbId, revision, event: 'resubmitted', at, actorId: personId, changes: Object.keys(told).length ? told : null });
    if (elementTicket) {
      await addEvent(db, opened
        ? { ticketId: elementTicket.dbId, revision: 1, event: 'opened_on_resubmit', at, actorId: personId, otherTicketId: datasetTicket.dbId }
        : { ticketId: elementTicket.dbId, revision: elementTicket.revision, event: 'resubmitted', at, actorId: personId, changes: Object.keys(told).length ? told : null });
    }
    return { ids: [datasetTicket.id, elementTicket?.id].filter(Boolean), revision };
  }, db);
}

/**
 * Resubmits an edited data element Edit ticket (AP-38), in Business Metadata's transaction `db`. `element` is
 * { divisionId, stewardId, ownerId, changed }. A change, a rejection or a retraction starts it again from the steward.
 * Returns { ids, revision }.
 */
export async function resubmitElementEditTicket({ ticketId, element }, person, db) {
  return change(async (db, tickets, at) => {
    const ticket = findTicket(tickets, ticketId);
    if (!ticket || !canEdit(ticket, person) || ticket.archivedAt || !editOf(ticket) || ticket.dataset) {
      throw new Error("You can't edit this ticket. Reload it to see where it is.");
    }
    const personId = userIdOf(person);
    const item = activeItems(ticket)[0];
    const wasStopped = ['rejected', 'retracted'].includes(progressOf(item).status);
    const revision = ticket.revision + 1;
    await db.query('UPDATE approval_tickets SET revision = $2 WHERE id = $1', [ticket.dbId, revision]);
    await db.query(
      'UPDATE approval_items SET division_id = $2, changed_in_revision = CASE WHEN $3 THEN $4 ELSE changed_in_revision END WHERE id = $1',
      [item.dbId, element.divisionId, Boolean(element.changed), revision],
    );
    if (element.changed || wasStopped) await restartItem(db, item, ticket.dbId, revision, element, personId, at);
    else await branchSteps(db, ticket.dbId, element);
    await addEvent(db, { ticketId: ticket.dbId, revision, event: 'resubmitted', at, actorId: personId, changes: element.changed ? { changed: [item.dbId] } : null });
    return { ids: [ticket.id], revision };
  }, db);
}
