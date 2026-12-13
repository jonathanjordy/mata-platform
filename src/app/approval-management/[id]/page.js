import { notFound } from 'next/navigation';
import { getTicket } from '@/modules/approvals';
import { getEditChanges, getNameClashes, getSubmittedDataElements, getSubmittedDataset } from '@/modules/business-metadata';
import TicketDetail from '@/modules/approvals/views/TicketDetail';
import { getCurrentUser } from '@/lib/currentUser';
import { archive, decideOnItems, retract } from '../actions';

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: id };
}

export default async function TicketPage({ params, searchParams }) {
  const { id } = await params;
  const { from } = await searchParams;
  const currentUser = await getCurrentUser();
  const ticket = await getTicket(id, currentUser);
  if (!ticket) notFound();

  // New data elements aren't in the repository yet, so the ticket page shows them in a pop-up with these details.
  const newElementIds = [
    ...ticket.items.map(({ elementId }) => elementId),
    ...(ticket.datasetElements ?? []).filter(({ isNew }) => isNew).map(({ elementId }) => elementId),
  ].filter(Boolean);

  // Back goes to the tab the ticket was opened from. Opened another way, such as from a linked ticket: the tab where
  // the ticket shows up for this person.
  const tab = ['incoming', 'outgoing'].includes(from) ? from : ticket.isSubmitter ? 'outgoing' : 'incoming';

  return (
    <TicketDetail
      backHref={`/approval-management?tab=${tab}`}
      ticket={ticket}
      currentUser={currentUser}
      newElements={await getSubmittedDataElements(newElementIds)}
      // PRD AP-29: the dataset's own fields, which its approvers review in a pop-up like a data element's.
      dataset={ticket.datasetId && ticket.kind === 'dataset' ? await getSubmittedDataset(ticket.datasetId) : null}
      // PRD AP-49: data elements whose name the repository already has, which a metadata specialist can't approve.
      nameClashes={await getNameClashes(newElementIds)}
      // PRD 6.2: an Edit ticket shows what it changes in the repository. A dataset edit's data element ticket only
      // holds new data elements, so it has nothing to compare.
      changes={ticket.edit?.kind === ticket.kind ? await getEditChanges(ticket.edit, ticket.datasetElements ?? []) : null}
      onDecide={decideOnItems}
      onRetract={retract}
      onArchive={archive}
    />
  );
}
