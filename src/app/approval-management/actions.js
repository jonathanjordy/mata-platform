'use server';

import { archiveTicket, decide, getTicket, retractTicket } from '@/modules/approvals';
import { getNameClashes, publishApproved, resubmitElementEdit, resubmitMetadata } from '@/modules/business-metadata';
import { getCurrentUser } from '@/app/currentUser';

// Each action returns { error } with a message for the page, or {} when it worked. An error with a code, such as
// `ticket_changed`, also returns it, so the page can tell that case apart.
const attempt = async (work) => {
  try {
    await work(await getCurrentUser());
    return {};
  } catch (error) {
    return error.code ? { error: error.message, code: error.code } : { error: error.message };
  }
};

/**
 * Approves or rejects items of a ticket: { ticketId, revision, itemIds, decision, reason }. `revision` is the one the
 * page showed; if the ticket was resubmitted since, nothing is saved and the result has code `ticket_changed` (AP-31).
 * A metadata specialist can't approve a data element whose name the repository already has (PRD AP-49). The decision
 * that approves a ticket also puts what it approved in the repository, in the same transaction (AP-28, AP-43).
 */
export async function decideOnItems({ ticketId, revision, itemIds, decision, reason }) {
  return attempt(async (person) => {
    const items = (await getTicket(ticketId, person))?.items ?? [];
    const clashes = await getNameClashes(items.map(({ elementId }) => elementId).filter(Boolean));
    const blocked = Object.fromEntries(
      items
        .filter(({ elementId }) => clashes[elementId])
        .map(({ id, name, elementId }) => [
          id,
          `${name} can't be approved: the repository already has a data element called ${clashes[elementId]}. Reject it so the submitter can rename it or pick the existing one.`,
        ])
    );
    await decide({ ticketId, revision, itemIds, decision, reason, blocked }, person, publishApproved);
  });
}

/** The submitter retracts a waiting ticket (AP-30). */
export async function retract(input) {
  return attempt((person) => retractTicket(input, person));
}

/** The submitter archives a rejected or retracted ticket (AP-32). */
export async function archive(input) {
  return attempt((person) => archiveTicket(input, person));
}

/** The submitter resubmits an edited submission (AP-38). Returns { ids, revision } or { error }. */
export async function resubmit(ticketId, form) {
  try {
    return await resubmitMetadata({ ticketId, form }, await getCurrentUser());
  } catch (error) {
    return { error: error.message };
  }
}

/** The submitter resubmits an edited data element Edit ticket (PRD 6.2, AP-38). Returns { ids, revision } or { error }. */
export async function resubmitElement(ticketId, form) {
  try {
    return await resubmitElementEdit({ ticketId, form }, await getCurrentUser());
  } catch (error) {
    return { error: error.message };
  }
}
