import Link from 'next/link';

// Small pieces shared by the ticket list and the ticket page.

export const STATUS_LABELS = {
  waiting: 'Waiting for approval',
  approved: 'Approved',
  rejected: 'Rejected',
  retracted: 'Retracted',
  archived: 'Archived',
  cancelled: 'Cancelled',
};

const statusClasses = {
  waiting: 'badge-dataset',
  approved: 'badge-c1',
  rejected: 'badge-c4',
  retracted: 'badge-c4', // Treated like a rejection (AP-30)
  archived: 'bg-gray-50 border-gray-200 text-gray-600',
  cancelled: 'bg-gray-50 border-gray-200 text-gray-600',
};

/**
 * AP-26: the one short status a ticket shows in the list. A data element ticket whose items are all approved is still
 * waiting, for its dataset ticket (AP-12), and says so.
 */
export const StatusBadge = ({ status, waitingForDataset = false }) => (
  <span className={`badge whitespace-nowrap ${statusClasses[status]}`}>
    {status === 'waiting' && waitingForDataset ? 'Waiting for dataset approval' : STATUS_LABELS[status]}
  </span>
);

/** AP-26: whether a ticket approves a dataset or data elements. */
export const KindBadge = ({ kind }) =>
  kind === 'dataset' ? (
    <span className="badge badge-dataset whitespace-nowrap">Dataset</span>
  ) : (
    <span className="badge badge-data-element whitespace-nowrap">Data Element</span>
  );

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

export const formatDate = (iso) => dateFormat.format(new Date(iso));
export const formatDateTime = (iso) => dateTimeFormat.format(new Date(iso));

/** A link to another ticket, with the lime underline. */
export const TicketLink = ({ id, testId }) => (
  <Link
    href={`/approval-management/${id}`}
    className="font-medium text-[#1A1A1A] underline decoration-[#A7D129] decoration-2 underline-offset-4 hover:decoration-[#96BD24] transition-colors"
    data-testid={testId}
  >
    {id}
  </Link>
);

/** A person's name with their division under it, as in the governance panel. */
export const Person = ({ name, division }) => (
  <>
    <span className="block font-medium">{name}</span>
    {division && <span className="block text-xs text-gray-500">{division}</span>}
  </>
);
