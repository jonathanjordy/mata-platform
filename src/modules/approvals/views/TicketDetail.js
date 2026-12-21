'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Archive,
  ArrowLeft,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Clock,
  ExternalLink,
  Eye,
  History,
  Info,
  Pause,
  Pencil,
  Undo2,
  X,
} from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import Button, { unavailableButtonClass } from '@/components/Button';
import UnavailableButton from '@/components/UnavailableButton';
import DataElementPeek from '@/components/DataElementPeek';
import DatasetSubmissionPeek from '@/components/DatasetSubmissionPeek';
import Field from '@/components/Field';
import { TextAreaField } from '@/components/FormFields';
import NewElementTag from '@/components/NewElementTag';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import ApprovalChain from './ApprovalChain';
import { KindBadge, Person, StatusBadge, TicketLink, formatDate, formatDateTime } from './TicketParts';

const listOfNames = (names) =>
  names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** AP-27: the approval chain, one row per owner division. */
const stagesOf = ({ branches, specialistStage }) => [
  {
    label: 'Data Steward',
    approvers: branches.map(({ division, steward }) => ({ key: division, detail: division, ...steward })),
  },
  {
    label: 'Data Owner',
    approvers: branches.map(({ division, owner }) => ({ key: division, detail: division, ...owner })),
  },
  {
    label: 'Metadata Specialist',
    approvers: [{ key: 'specialist', detail: 'Final approval', ...specialistStage }],
  },
];

const Card = ({ title, action, testId, children }) => (
  <section className="bg-white rounded-lg border border-gray-200 p-6 sm:p-8" data-testid={testId}>
    {title && (
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-semibold text-[#1A1A1A]">{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
);

/**
 * How the change list reads for each ticket status (PRD AP-43): while it can still be approved, the repository has the
 * old version; once approved, it has the new one; archived or cancelled, it keeps the old one for good.
 */
const EDIT_STATES = {
  approved: { before: 'Before', after: 'After', note: ' now shows these changes. They are compared with how it was before.' },
  archived: { before: 'In the repository', after: 'Proposed', note: ', which keeps it as it is: this ticket was archived.' },
  cancelled: { before: 'In the repository', after: 'Proposed', note: ', which keeps it as it is: this ticket was cancelled.' },
  open: { before: 'Now', after: 'After approval', note: ', which stays as it is until this ticket is approved.' },
};

/**
 * What an Edit ticket changes in the repository (PRD 6.2): each changed field next to the version it replaces, and
 * for a dataset the data elements it gains and loses. `changes` is { name, href, fields, added, removed }, where
 * `name` is the record as the repository has it now; `status` is the ticket's.
 */
const EditChanges = ({ changes, status }) => {
  const words = EDIT_STATES[status] ?? EDIT_STATES.open;
  const elementRows = [
    ...changes.added.map((name) => ({ name, label: 'Added to the dataset' })),
    ...changes.removed.map((name) => ({ name, label: 'Taken out of the dataset' })),
  ];
  return (
    <Card title={status === 'approved' ? 'What Changed' : 'What Changes'} testId="edit-changes">
      {changes.href ? (
        <p className="-mt-3 mb-6 text-sm text-gray-600" data-testid="edit-changes-note">
          {status === 'approved' ? 'Approved: ' : 'Compared with '}
          <Link
            href={changes.href}
            target="_blank"
            className="inline-flex items-center gap-1 font-medium text-[#1A1A1A] underline decoration-[#A7D129] decoration-2 underline-offset-4"
            data-testid="edit-changes-record-link"
          >
            {changes.name} in the repository
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          {words.note}
        </p>
      ) : (
        // PRD AP-54: the record was deleted since, so there is no page to open.
        <p className="-mt-3 mb-6 text-sm text-gray-600" data-testid="edit-changes-note">
          <span className="font-medium text-[#1A1A1A]">{changes.name}</span> has been deleted from the repository since.
          These are the changes this ticket {status === 'approved' ? 'made' : 'proposed'}.
        </p>
      )}
      {changes.fields.length > 0 && (
        <ul className="border border-gray-200 rounded-lg divide-y divide-gray-200 overflow-hidden" data-testid="edit-change-list">
          {changes.fields.map(({ field, label, before, after }) => (
            <li
              key={field}
              className="grid grid-cols-1 md:grid-cols-[11rem_minmax(0,1fr)_minmax(0,1fr)] gap-x-6 gap-y-2 p-4 sm:px-6"
              data-testid={`edit-change-${field}`}
            >
              <p className="text-sm font-medium text-[#1A1A1A]">{label}</p>
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">{words.before}</p>
                <p className="mt-0.5 text-sm text-gray-600 whitespace-pre-line [overflow-wrap:anywhere]">{before || 'Empty'}</p>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">{words.after}</p>
                <p className="mt-0.5 text-sm font-medium text-[#1A1A1A] whitespace-pre-line [overflow-wrap:anywhere]">{after || 'Empty'}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {elementRows.length > 0 && (
        <ul
          className={`border border-gray-200 rounded-lg divide-y divide-gray-200 overflow-hidden ${changes.fields.length ? 'mt-4' : ''}`}
          data-testid="edit-element-changes"
        >
          {elementRows.map(({ name, label }) => (
            <li key={`${label}-${name}`} className="grid grid-cols-1 md:grid-cols-[11rem_minmax(0,1fr)] gap-x-6 gap-y-1 p-4 sm:px-6">
              <p className="text-sm font-medium text-[#1A1A1A]">Data Element</p>
              <p className="text-sm text-gray-600">
                <span className="font-medium text-[#1A1A1A]">{name}</span>: {label.toLowerCase()}
              </p>
            </li>
          ))}
        </ul>
      )}
      {changes.fields.length === 0 && elementRows.length === 0 && (
        <p className="text-sm text-gray-500">Nothing differs from the repository any more.</p>
      )}
    </Card>
  );
};

/** A message about the ticket as a whole. `tone` is info or problem. */
const Notice = ({ tone = 'info', testId, children }) => {
  const Icon = tone === 'problem' ? CircleAlert : Info;
  return (
    <p
      className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg text-sm leading-relaxed text-gray-700"
      data-testid={testId}
    >
      <Icon
        className={`w-5 h-5 shrink-0 ${tone === 'problem' ? 'text-destructive' : 'text-gray-500'}`}
        aria-hidden="true"
      />
      <span>{children}</span>
    </p>
  );
};

/** Where an item is, with a reason when it was rejected. */
const Progress = ({ progress }) => {
  const Icon = { approved: Check, rejected: X, retracted: Undo2, waiting: Clock, halted: Pause }[progress.status];
  const color = {
    approved: 'text-[#5A7416]',
    rejected: 'text-destructive',
    retracted: 'text-destructive',
    waiting: 'text-gray-500',
    halted: 'text-gray-500',
  }[progress.status];
  return (
    <div className="flex items-start gap-2 min-w-0">
      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${color}`} aria-hidden="true" />
      <div className="min-w-0 text-sm">
        <p className="font-medium text-gray-900">{progress.label}</p>
        {progress.detail && <p className="text-xs text-gray-500">{progress.detail}</p>}
        {progress.reason && (
          <p className="mt-2 text-sm leading-relaxed text-gray-600 break-words">&ldquo;{progress.reason}&rdquo;</p>
        )}
      </div>
    </div>
  );
};

/** An eye button that opens a quick look at a new data element, which has no repository page yet. */
const PeekButton = ({ element, progress }) => (
  <DataElementPeek
    element={element}
    footer={progress && <Progress progress={progress} />}
    trigger={
      <button
        type="button"
        className="inline-flex items-center justify-center w-11 h-11 shrink-0 bg-white border border-gray-200 rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
        aria-label={`View ${element.name}`}
        data-testid={`peek-element-${element.id}`}
      >
        <Eye className="w-4 h-4" aria-hidden="true" />
      </button>
    }
  />
);

/** A data element that is already in the repository opens its own page, in a new tab. */
const RepositoryLink = ({ id, name }) => (
  <a
    href={`/repository/element/${id}`}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 h-11 px-3 shrink-0 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 transition-colors"
    aria-label={`View ${name} in a new tab`}
    data-testid={`view-existing-${id}`}
  >
    View
    <ExternalLink className="w-4 h-4" aria-hidden="true" />
  </a>
);

const actionButton =
  'inline-flex items-center justify-center gap-2 h-11 px-4 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed transition-colors';
const restingActionButton =
  'inline-flex items-center justify-center gap-2 h-11 px-4 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A]';

// AP-12: why a dataset's Approve is grey while its data element ticket waits.
const ELEMENTS_FIRST = 'All the data elements need to be approved first.';

/** AP-39: an item added or changed in the latest revision, for approvers to look at again. */
const RevisionTag = ({ change }) => (
  <span
    className="inline-block px-2 py-0.5 bg-white border border-[#A7D129] rounded text-xs font-medium text-[#5A7416]"
    data-testid={`revision-tag-${change.kind}`}
  >
    {change.kind === 'new' ? 'New' : 'Changed'} in revision {change.revision}
  </span>
);

/** Marks an item whose decision is the viewer's to make. */
const YourTurnTag = () => (
  <span
    className="inline-block px-2 py-0.5 bg-[#A7D129] rounded text-xs font-semibold text-[#1A1A1A]"
    data-testid="your-turn-tag"
  >
    Waiting for action
  </span>
);

/**
 * One item of the ticket: what it is, where it is, and what the person viewing may do with it. An item with details
 * to look at (`element`: a data element, or the dataset) is decided in its Review pop-up (AP-29), so its row only
 * opens it. One without them, such as an older sample dataset, is decided right here.
 */
const ItemRow = ({ item, element, isBusy, onApprove, onReject, onReview }) => (
  <li
    // Data element rows keep the action column one width, Review or not, so their statuses line up.
    className={`relative grid grid-cols-1 items-start gap-x-6 gap-y-4 p-4 sm:p-6 ${
      element ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_8rem]' : 'md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]'
    }`}
    data-testid={`item-${item.id}`}
  >
    {item.canDecide && <span className="absolute inset-y-0 left-0 w-1 bg-[#A7D129]" aria-hidden="true" />}
    <div className="min-w-0">
      <p className="flex flex-wrap items-center gap-2 text-base font-semibold text-[#1A1A1A] break-words">
        {item.name}
        {item.canDecide && <YourTurnTag />}
        {item.change && <RevisionTag change={item.change} />}
      </p>
      <p className="mt-0.5 text-xs text-gray-500">{item.division}</p>
    </div>
    <Progress progress={item.progress} />
    {element ? (
      <div className="flex md:justify-end">
        {item.canDecide ? (
          <Button onClick={() => onReview(item.id)} aria-label={`Review ${item.name}`} data-testid={`review-${item.id}`}>
            <Eye className="w-4 h-4" aria-hidden="true" />
            Review
          </Button>
        ) : (
          <button
            type="button"
            onClick={() => onReview(item.id)}
            className="inline-flex items-center justify-center w-11 h-11 shrink-0 bg-white border border-gray-200 rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
            aria-label={`View ${item.name}`}
            data-testid={item.elementId ? `peek-element-${item.elementId}` : `peek-${item.id}`}
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    ) : (
      item.canDecide && (
        <div className="flex flex-wrap items-center gap-2 md:justify-end">
          {item.canApprove && (
            <button
              type="button"
              className={actionButton}
              disabled={isBusy}
              onClick={() => onApprove([item])}
              aria-label={`Approve ${item.name}`}
              data-testid={`approve-${item.id}`}
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              Approve
            </button>
          )}
          {item.approveAfterElements && (
            <UnavailableButton
              className={restingActionButton}
              hint={ELEMENTS_FIRST}
              aria-label={`Approve ${item.name}`}
              data-testid={`approve-${item.id}-unavailable`}
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              Approve
            </UnavailableButton>
          )}
          <button
            type="button"
            className={actionButton}
            disabled={isBusy}
            onClick={() => onReject([item])}
            aria-label={`Reject ${item.name}`}
            data-testid={`reject-${item.id}`}
          >
            <X className="w-4 h-4" aria-hidden="true" />
            Reject
          </button>
        </div>
      )
    )}
  </li>
);

const ItemList = ({ children, testId }) => (
  <ul className="border border-gray-200 rounded-lg divide-y divide-gray-200 overflow-hidden" data-testid={testId}>
    {children}
  </ul>
);

/** AP-20: rejecting needs a reason, which the submitter sees. */
const RejectDialog = ({ items, isBusy, onCancel, onConfirm }) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState(null);
  const names = items ? listOfNames(items.map(({ name }) => name)) : '';

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!reason.trim()) {
      setError('Write why you are rejecting it.');
      document.getElementById('reject-reason')?.focus();
      return;
    }
    onConfirm(reason);
  };

  return (
    <Dialog open={items !== null} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl p-6 sm:p-8 rounded-xl" data-testid="reject-dialog">
        <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A] [overflow-wrap:anywhere]">
          Reject {names}?
        </DialogTitle>
        <DialogDescription className="mt-2 text-base text-gray-600">
          The submitter sees your reason and can fix it. Items that were already approved stay approved.
        </DialogDescription>
        <form onSubmit={handleSubmit} noValidate className="mt-6">
          <TextAreaField
            id="reject-reason"
            label="Reason"
            required
            rows={4}
            value={reason}
            onChange={(value) => {
              setReason(value);
              if (value.trim()) setError(null);
            }}
            placeholder="Already in the repository as Product Type"
            hint="Say what is wrong and what to do instead."
            error={error}
          />
          <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-6 sm:mt-8">
            <Button variant="secondary" onClick={onCancel} data-testid="reject-cancel-button">
              Cancel
            </Button>
            <Button type="submit" disabled={isBusy} data-testid="reject-confirm-button">
              Reject
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const REASON_ERROR = 'Write why you are rejecting it.';

/**
 * AP-29: the Review pop-up of one item, with everything it says and the decision at the bottom for the person whose
 * turn it is. Rejecting asks for the reason right there (AP-20). Pass `element` for a data element, or `dataset` and
 * its `elements` for a dataset.
 */
const ItemReview = ({ item, element, dataset, elements, clash, isBusy, onClose, onApprove, onReject }) => {
  // PRD AP-49: a data element whose name the repository already has can't be approved by a metadata specialist.
  const blocked = clash && item.stage === 'specialist';
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState(null);

  const confirmReject = (event) => {
    event.preventDefault();
    if (!reason.trim()) {
      setError(REASON_ERROR);
      document.getElementById('review-reject-reason')?.focus();
      return;
    }
    onReject([item], reason);
  };

  const footer = rejecting ? (
    <form onSubmit={confirmReject} noValidate data-testid="review-reject-form">
      <TextAreaField
        id="review-reject-reason"
        label={`Why are you rejecting ${item.name}?`}
        required
        rows={3}
        value={reason}
        onChange={(value) => {
          setReason(value);
          if (value.trim()) setError(null);
        }}
        placeholder={dataset ? 'The definition doesn’t say which transactions it covers' : 'Already in the repository as Product Type'}
        hint="The submitter sees this. Say what is wrong and what to do instead."
        error={error}
      />
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-4">
        <Button variant="secondary" onClick={() => setRejecting(false)} data-testid="review-reject-cancel-button">
          Cancel
        </Button>
        <Button type="submit" disabled={isBusy} data-testid="review-reject-confirm-button">
          Reject {item.name}
        </Button>
      </div>
    </form>
  ) : (
    <div className="flex flex-wrap items-center justify-between gap-4">
      {clash && (
        <p className="flex items-start gap-2 w-full text-sm text-destructive" role="status" data-testid="review-name-clash">
          <CircleAlert className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            The repository already has a data element called {clash}. A metadata specialist can&rsquo;t approve this one
            until it is renamed or replaced by the existing one.
          </span>
        </p>
      )}
      <Progress progress={item.progress} />
      {item.canDecide && (
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setRejecting(true)} disabled={isBusy} data-testid="review-reject-button">
            <X className="w-4 h-4" aria-hidden="true" />
            Reject
          </Button>
          {item.canApprove && !blocked && (
            <Button onClick={() => onApprove([item])} disabled={isBusy} data-testid="review-approve-button">
              <Check className="w-4 h-4" aria-hidden="true" />
              Approve
            </Button>
          )}
          {item.approveAfterElements && (
            <UnavailableButton
              className={unavailableButtonClass()}
              hint={ELEMENTS_FIRST}
              data-testid="review-approve-button-unavailable"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              Approve
            </UnavailableButton>
          )}
        </div>
      )}
    </div>
  );

  const shared = { open: true, onOpenChange: (isOpen) => !isOpen && onClose(), badge: item.canDecide && <YourTurnTag />, footer };
  return dataset ? (
    <DatasetSubmissionPeek dataset={dataset} elements={elements} {...shared} />
  ) : (
    <DataElementPeek element={element} {...shared} />
  );
};

const secondaryButton =
  'inline-flex items-center gap-2 h-11 px-4 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 active:translate-y-px transition-colors';

/** AP-33: what the submitter can do with the ticket. Edit opens the submission in the Add Metadata steps (AP-34). */
const ActionsMenu = ({ ticket, onRetract, onEdit, onArchive }) => {
  const [open, setOpen] = useState(false);
  const actions = [
    ticket.canRetract && { id: 'retract', label: 'Retract', hint: 'Take it back to change it', Icon: Undo2, onSelect: onRetract },
    ticket.canEdit && { id: 'edit', label: 'Edit', hint: 'Change it, then resubmit', Icon: Pencil, onSelect: onEdit },
    ticket.canArchive && { id: 'archive', label: 'Archive', hint: "Stop it for good", Icon: Archive, onSelect: onArchive },
  ].filter(Boolean);
  if (actions.length === 0) return null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className={secondaryButton} data-testid="ticket-actions-button">
          Actions
          <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-1 bg-white border-gray-200 rounded-lg" data-testid="ticket-actions-menu">
        {actions.map(({ id, label, hint, Icon, onSelect }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setOpen(false);
              onSelect();
            }}
            className="flex items-start gap-3 w-full px-3 py-3 rounded-md text-left hover:bg-gray-50 transition-colors"
            data-testid={`ticket-action-${id}`}
          >
            <Icon className="w-5 h-5 mt-0.5 shrink-0 text-gray-500" aria-hidden="true" />
            <span>
              <span className="block text-sm font-medium text-[#1A1A1A]">{label}</span>
              <span className="block text-xs text-gray-500">{hint}</span>
            </span>
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
};

/**
 * Asks before retracting or archiving, and says when the ticket changed under a decision. `confirm` is null while
 * closed, else { title, description, warning, label, cancelLabel, run }. The warning, if any, says what can't be undone.
 */
const ConfirmDialog = ({ confirm, isBusy, onCancel }) => (
  <Dialog open={confirm !== null} onOpenChange={(isOpen) => !isOpen && onCancel()}>
    <DialogContent className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl p-6 sm:p-8 rounded-xl" data-testid="confirm-dialog">
      <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">{confirm?.title}</DialogTitle>
      <DialogDescription className="mt-2 text-base leading-relaxed text-gray-600">{confirm?.description}</DialogDescription>
      {confirm?.warning && (
        <div className="mt-6">
          <Notice tone="problem" testId="confirm-warning">
            <span className="font-medium text-[#1A1A1A]">{confirm.warning}</span>
          </Notice>
        </div>
      )}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-8">
        <Button variant="secondary" onClick={onCancel} data-testid="confirm-cancel-button">
          {confirm?.cancelLabel ?? 'Cancel'}
        </Button>
        <Button onClick={() => confirm?.run()} disabled={isBusy} data-testid="confirm-button">
          {confirm?.label}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);

/** AP-25: everything that happened on the ticket, newest first, in a pop-up. */
const HistoryDialog = ({ open, ticketId, timeline, onClose }) => (
  <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
    <DialogContent
      className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-3xl max-h-[85vh] p-0 rounded-xl overflow-hidden"
      data-testid="history-dialog"
    >
      <div className="px-6 sm:px-8 pt-6 sm:pt-8 pb-4 border-b border-gray-200">
        <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">History of {ticketId}</DialogTitle>
        <DialogDescription className="mt-1 text-sm text-gray-600">Everything that happened, newest first.</DialogDescription>
      </div>
      <ol className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-5">
        {timeline.map((entry, index) => (
          <li key={index} className="relative pl-6">
            <span className="absolute left-0 top-2 w-2 h-2 rounded-full bg-gray-300" aria-hidden="true" />
            <p className="text-xs text-gray-500">{formatDateTime(entry.at)}</p>
            <p className="mt-0.5 text-sm text-gray-900 break-words">
              <span className="font-medium">{entry.by}</span> {entry.text}
            </p>
            {entry.reason && (
              <p className="mt-1 text-sm leading-relaxed text-gray-600 break-words">&ldquo;{entry.reason}&rdquo;</p>
            )}
          </li>
        ))}
      </ol>
    </DialogContent>
  </Dialog>
);

/** The notices at the top of a ticket: what is holding it up, and what the person viewing can do. */
const Notices = ({ ticket }) => {
  const rejected = ticket.items.filter(({ progress }) => progress.status === 'rejected');
  const notices = [];

  if (ticket.status === 'archived') {
    notices.push(
      <Notice key="archived" testId="notice-archived">
        {ticket.isSubmitter ? 'You archived' : `${ticket.submittedBy} archived`} this ticket on{' '}
        {formatDate(ticket.archivedAt)}. It won&apos;t continue.
      </Notice>
    );
  }
  if (ticket.status === 'retracted') {
    notices.push(
      <Notice key="retracted" tone="problem" testId="notice-retracted">
        {ticket.isSubmitter ? (
          <>
            You retracted this ticket on {formatDate(ticket.retractedAt)}. Edit it and resubmit under this ID, or archive
            it if you don&apos;t want to continue. Both are in Actions. Anything you don&apos;t change keeps its
            approvals.
          </>
        ) : (
          <>
            {ticket.submittedBy} retracted this ticket on {formatDate(ticket.retractedAt)} to change it. Nobody can decide
            on it until it is resubmitted. Approvals stay for anything that isn&apos;t changed.
          </>
        )}
      </Notice>
    );
  }
  if (ticket.status === 'cancelled') {
    notices.push(
      <Notice key="cancelled" testId="notice-cancelled">
        Cancelled on {formatDate(ticket.cancelledAt)}: every new data element was deleted, so{' '}
        {ticket.linked ? <TicketLink id={ticket.linked.id} /> : 'the dataset'} no longer waits for this ticket.
      </Notice>
    );
  }
  // PRD AP-54: a deleted record's tickets stay and still name it.
  if (ticket.deletedRecords?.length) {
    const names = ticket.deletedRecords;
    notices.push(
      <Notice key="record-deleted" testId="notice-record-deleted">
        {names.length < 2 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`}{' '}
        {names.length === 1 ? 'has' : 'have'} been deleted from the repository since. This ticket keeps what was sent.
      </Notice>
    );
  }
  const halted = ['retracted', 'archived'].includes(ticket.status);
  if (halted) {
    // Nothing below applies while nobody can decide.
  } else if (rejected.length && ticket.isSubmitter) {
    notices.push(
      <Notice key="rejected" tone="problem" testId="notice-rejected">
        {ticket.kind === 'dataset'
          ? 'The dataset was rejected. Edit the ticket to fix it and resubmit under this ID, or archive it if you don\'t want to continue. Both are in Actions.'
          : `${plural(rejected.length, 'data element')} ${rejected.length === 1 ? 'was' : 'were'} rejected. Edit the ticket to fix or delete ${
              rejected.length === 1 ? 'it' : 'them'
            } and resubmit under this ID, or archive it if you don't want to continue. Both are in Actions.`}
      </Notice>
    );
  } else if (rejected.length) {
    notices.push(
      <Notice key="rejected" tone="problem" testId="notice-rejected">
        {plural(rejected.length, 'item')} {rejected.length === 1 ? 'was' : 'were'} rejected. This ticket waits for{' '}
        {ticket.submittedBy} to fix {rejected.length === 1 ? 'it' : 'them'}. The other items carry on.
      </Notice>
    );
  }
  // AP-12: every data element is approved; they reach the repository with their dataset.
  if (ticket.waitingForDataset) {
    const datasetStopped = ['rejected', 'retracted'].includes(ticket.linked.status);
    notices.push(
      <Notice key="dataset" testId="notice-waiting-for-dataset">
        Waiting for dataset approval. Every data element here is approved. They are added to the repository together
        with their dataset, once <TicketLink id={ticket.linked.id} /> is approved
        {datasetStopped
          ? `. That ticket was ${ticket.linked.status}, so it waits for ${ticket.isSubmitter ? 'you' : ticket.submittedBy} to resubmit it.`
          : '.'}
      </Notice>
    );
  }
  if (ticket.waitingForElements && !halted) {
    notices.push(
      <Notice key="elements" testId="notice-waiting-for-elements">
        Waiting for data elements. The metadata specialist reviews this dataset together with{' '}
        <TicketLink id={ticket.linked.id} />, once every division has approved its data elements.
      </Notice>
    );
  }
  if (ticket.needsElementsApproved && ticket.isSpecialist) {
    notices.push(
      <Notice key="approve-first" testId="notice-approve-elements-first">
        Approve <TicketLink id={ticket.linked.id} /> first. A dataset can&apos;t be approved while its data elements
        are waiting.
      </Notice>
    );
  }
  // AP-11: other specialists see who took it; only that specialist can decide.
  if (ticket.takenByOther && ticket.isSpecialist && ticket.status === 'waiting') {
    notices.push(
      <Notice key="taken" testId="notice-specialist">
        {ticket.linked && ticket.linked.status !== 'cancelled' ? 'This ticket and its linked one are' : 'This ticket is'} being
        reviewed by {ticket.specialist}. Only they can decide on it.
      </Notice>
    );
  }

  return notices.length ? <div className="mt-6 space-y-3">{notices}</div> : null;
};

const TicketDetail = ({
  ticket,
  newElements,
  dataset = null,
  nameClashes = {},
  changes = null,
  backHref,
  onDecide,
  onRetract,
  onArchive,
}) => {
  const router = useRouter();
  const [isBusy, startWork] = useTransition();
  const [rejecting, setRejecting] = useState(null); // The items being rejected, while the dialog is open
  const [reviewingId, setReviewingId] = useState(null); // The data element item open in its preview
  const [showHistory, setShowHistory] = useState(false);
  const [message, setMessage] = useState(null); // { tone: 'success' | 'problem', text, where: 'header' | 'items' }
  const [confirm, setConfirm] = useState(null); // The retract or archive question, while it is open

  const isDataset = ticket.kind === 'dataset';
  const yourTurn = ticket.items.filter((item) => item.canDecide);
  const reviewing = ticket.items.find(({ id }) => id === reviewingId);

  const run = (work, success, where = 'items') =>
    startWork(async () => {
      const { error, code } = await work();
      if (code === 'ticket_changed') return ticketChanged(error);
      setMessage(error ? { tone: 'problem', text: error, where } : { tone: 'success', text: success, where });
      setConfirm(null);
      if (!error) {
        setReviewingId(null);
        router.refresh();
      }
    });

  // AP-31: the ticket was resubmitted after this page loaded, so nothing was decided. Say so, and offer a reload.
  const ticketChanged = (text) => {
    setReviewingId(null);
    setMessage(null);
    setConfirm({
      title: 'This ticket has changed',
      description: text,
      label: 'Reload',
      cancelLabel: 'Close',
      run: () => {
        setConfirm(null);
        router.refresh();
      },
    });
  };

  // AP-30, AP-32: the linked ticket goes along when it is still open.
  const linkedOpen = (statuses) => ticket.linked && statuses.includes(ticket.linked.status);
  const both = (statuses) => (linkedOpen(statuses) ? `${ticket.id} and ${ticket.linked.id}` : ticket.id);
  // A data element ticket waiting for its dataset has nothing left to retract, so it stays as it is (AP-12).
  const retractsLinked = linkedOpen(['waiting']) && !ticket.linked.waitingForDataset;

  const askRetract = () => {
    const names = retractsLinked ? `${ticket.id} and ${ticket.linked.id}` : ticket.id;
    setConfirm({
      title: `Retract ${names}?`,
      description: `${names} come${retractsLinked ? '' : 's'} back to you and nobody can decide on ${
        retractsLinked ? 'them' : 'it'
      } until you edit and resubmit.`,
      // AP-30: like a rejection, approvals stay for whatever the submitter leaves unchanged.
      warning:
        'Anything you don’t change keeps its approvals. Anything you change starts again from the data steward when you resubmit.',
      label: 'Retract',
      run: () => run(() => onRetract({ ticketId: ticket.id }), `You retracted ${names}. Edit or archive from Actions.`, 'header'),
    });
  };

  const askArchive = () => {
    const names = both(['waiting', 'rejected', 'retracted']);
    setConfirm({
      title: `Archive ${names}?`,
      description: `${names} stop${linkedOpen(['waiting', 'rejected', 'retracted']) ? '' : 's'} for good. You can't edit or resubmit ${
        linkedOpen(['waiting', 'rejected', 'retracted']) ? 'them' : 'it'
      } afterwards.`,
      label: 'Archive',
      run: () => run(() => onArchive({ ticketId: ticket.id }), `You archived ${names}.`, 'header'),
    });
  };

  const messageView = (where) =>
    message?.where === where && (
      <p
        className={`flex items-start gap-2 text-sm font-medium ${
          message.tone === 'success' ? 'text-gray-900' : 'text-destructive'
        } ${where === 'header' ? 'mt-6' : 'mb-6'}`}
        data-testid="action-message"
      >
        {message.tone === 'success' ? (
          <CircleCheck className="w-5 h-5 shrink-0 text-[#5A7416]" aria-hidden="true" />
        ) : (
          <CircleAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
        )}
        {message.text}
      </p>
    );

  // AP-31: every decision names the revision this page shows, so the server refuses it if the ticket has moved on.
  const decideOn = (items, decision, reason) =>
    onDecide({ ticketId: ticket.id, revision: ticket.revision, itemIds: items.map(({ id }) => id), decision, reason });

  const approve = (items) =>
    run(() => decideOn(items, 'approved'), `You approved ${listOfNames(items.map(({ name }) => name))}.`);

  const reject = (items, reason) => {
    setRejecting(null);
    run(
      () => decideOn(items, 'rejected', reason),
      `You rejected ${listOfNames(items.map(({ name }) => name))}. ${ticket.submittedBy} can see your reason.`
    );
  };

  const rowProps = { isBusy, onApprove: approve, onReject: setRejecting, onReview: setReviewingId };

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="ticket-detail-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Breadcrumbs items={[{ label: 'Approval Management', href: backHref }, { label: ticket.id }]} />

        <div className="mb-8">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 self-start h-11 px-4 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            data-testid="back-button"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Approval Management
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_18rem] gap-6">
          <div className="min-w-0 space-y-6">
            <Card testId="ticket-header">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <KindBadge kind={ticket.kind} />
                  <StatusBadge status={ticket.status} waitingForDataset={ticket.waitingForDataset} />
                  {ticket.type === 'Edit' && (
                    <span
                      className="inline-block px-2 py-0.5 bg-white border border-gray-200 rounded text-xs font-medium text-gray-600"
                      data-testid="edit-ticket-tag"
                    >
                      Edit
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ActionsMenu
                    ticket={ticket}
                    onRetract={askRetract}
                    onEdit={() => router.push(`/approval-management/${ticket.id}/edit`)}
                    onArchive={askArchive}
                  />
                  <button
                    type="button"
                    onClick={() => setShowHistory(true)}
                    className={secondaryButton}
                    data-testid="view-history-button"
                  >
                    <History className="w-4 h-4" aria-hidden="true" />
                    View History ({ticket.timeline.length})
                  </button>
                </div>
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#1A1A1A]">{ticket.id}</h1>
              <p className="mt-3 text-base leading-relaxed text-gray-600">
                {isDataset
                  ? ticket.edit
                    ? `Approval of changes to the dataset ${ticket.datasetName}, owned by ${ticket.datasetDivision}.`
                    : `Approval of the dataset ${ticket.datasetName}, owned by ${ticket.datasetDivision}.`
                  : ticket.datasetName
                    ? `Approval of ${plural(ticket.itemCount, 'new data element')} for the dataset ${ticket.datasetName}.`
                    : ticket.edit
                      ? `Approval of changes to the data element ${ticket.elementName}${
                          ticket.items[0] ? `, owned by ${ticket.items[0].division}` : ''
                        }.`
                      : ticket.itemCount === 1
                        ? `Approval of the data element ${ticket.elementName}${
                            ticket.items[0] ? `, owned by ${ticket.items[0].division}` : ''
                          }.`
                        : `Approval of ${plural(ticket.itemCount, 'new data element')}.`}
              </p>
              <div aria-live="polite">{messageView('header')}</div>
              <Notices ticket={ticket} />
            </Card>

            {changes && <EditChanges changes={changes} status={ticket.status} />}

            <Card title="Approval Progress" testId="approval-progress">
              {ticket.branches.length > 0 ? (
                <ApprovalChain stages={stagesOf(ticket)} label={`Approvals for ${ticket.id}`} />
              ) : (
                <p className="text-sm text-gray-500">Nothing is left to approve in this ticket.</p>
              )}
              {ticket.branches.length > 1 && (
                <p className="mt-6 text-xs text-gray-500">
                  Each division goes from its data steward to its data owner on its own. The metadata specialist
                  reviews once every data owner has approved.
                </p>
              )}
            </Card>

            <Card
              title={isDataset ? 'Dataset' : `Data Elements (${ticket.itemCount})`}
              testId="ticket-items"
            >
              <div aria-live="polite">{messageView('items')}</div>

              {!isDataset && ticket.datasetName && (
                <p className="mb-6 text-sm text-gray-600">
                  Submitted together for {ticket.datasetName}
                  {ticket.linked && (
                    <>
                      , approved in <TicketLink id={ticket.linked.id} testId="items-linked-link" />
                    </>
                  )}
                  .
                </p>
              )}

              {!isDataset && yourTurn.length > 0 && (
                <div className="mb-6">
                  <Notice testId="notice-your-turn">
                    <span className="font-semibold text-[#1A1A1A]">
                      {yourTurn.length === ticket.items.length && yourTurn.length > 1
                        ? `All ${yourTurn.length} data elements are waiting for you.`
                        : `${yourTurn.length} of ${plural(ticket.items.length, 'data element')} ${
                            yourTurn.length === 1 ? 'is' : 'are'
                          } waiting for you.`}
                    </span>{' '}
                    Open each one marked Waiting for action with Review, check its details, then approve or reject it there.
                  </Notice>
                </div>
              )}

              {ticket.items.length > 0 ? (
                <ItemList testId="item-list">
                  {ticket.items.map((item) => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      // A dataset ticket's one item is the dataset: it is reviewed in a pop-up too (PRD AP-29).
                      element={isDataset ? dataset : newElements[item.elementId]}
                      {...rowProps}
                    />
                  ))}
                </ItemList>
              ) : (
                <p className="text-sm text-gray-500">Every data element in this ticket was deleted.</p>
              )}

              {isDataset && (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mt-8 mb-4">
                    <h3 className="text-base font-semibold text-[#1A1A1A]">
                      Data Elements in This Dataset ({ticket.datasetElements.length})
                    </h3>
                    {ticket.linked && (
                      <p className="text-sm text-gray-600">
                        New ones are approved in <TicketLink id={ticket.linked.id} testId="elements-linked-link" />
                      </p>
                    )}
                  </div>
                  <ItemList testId="dataset-element-list">
                    {ticket.datasetElements.map((element) => (
                      <li
                        key={element.name}
                        className="grid grid-cols-[minmax(0,1fr)_6rem] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_6rem] items-start gap-x-6 gap-y-3 px-4 py-4 sm:px-6"
                      >
                        <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-gray-900 break-words">
                          {element.name}
                          {element.isNew && <NewElementTag />}
                        </p>
                        <div className="col-span-full row-start-2 md:col-span-1 md:row-start-auto">
                          {element.isNew ? (
                            <Progress progress={element.progress} />
                          ) : element.deleted ? (
                            <p className="text-sm text-gray-500">Deleted from the repository since</p>
                          ) : (
                            <p className="text-sm text-gray-500">From the repository, already approved</p>
                          )}
                        </div>
                        <div className="flex justify-end col-start-2 row-start-1 md:col-start-3">
                          {element.isNew
                            ? newElements[element.elementId] && (
                                <PeekButton element={newElements[element.elementId]} progress={element.progress} />
                              )
                            : element.elementId && !element.deleted && <RepositoryLink id={element.elementId} name={element.name} />}
                        </div>
                      </li>
                    ))}
                  </ItemList>
                </>
              )}
            </Card>
          </div>

          <aside
            className="bg-white rounded-lg border border-gray-200 p-6 lg:sticky lg:top-24 lg:self-start"
            data-testid="ticket-info"
          >
            <h2 className="text-lg font-semibold text-[#1A1A1A]">Ticket Info</h2>
            <dl className="mt-4 space-y-4">
              <Field label="Ticket Type">
                <KindBadge kind={ticket.kind} />
              </Field>
              <Field label="Status">
                <StatusBadge status={ticket.status} waitingForDataset={ticket.waitingForDataset} />
              </Field>
              <Field label="Linked Ticket">
                {ticket.linked ? <TicketLink id={ticket.linked.id} testId="info-linked-link" /> : 'None'}
              </Field>
              <Field label="Metadata Specialist">{ticket.specialist ?? 'Not taken yet'}</Field>
            </dl>
            <section className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="text-sm font-semibold text-[#1A1A1A] mb-4">Submission Info</h3>
              <dl className="space-y-4">
                <Field label="Submitted By">
                  <Person name={ticket.submittedBy} division={ticket.submittedByDivision} />
                </Field>
                <Field label="Submitted Date">{formatDate(ticket.submittedAt)}</Field>
                <Field label="Submission Type">{ticket.type}</Field>
                <Field label="Revision">{ticket.revision}</Field>
              </dl>
            </section>
          </aside>
        </div>
      </div>

      <RejectDialog
        key={rejecting?.map(({ id }) => id).join() ?? 'closed'}
        items={rejecting}
        isBusy={isBusy}
        onCancel={() => setRejecting(null)}
        onConfirm={(reason) => reject(rejecting, reason)}
      />
      {reviewing && (isDataset ? dataset : newElements[reviewing.elementId]) && (
        <ItemReview
          key={reviewing.id}
          item={reviewing}
          element={newElements[reviewing.elementId]}
          dataset={isDataset ? dataset : null}
          elements={ticket.datasetElements ?? []}
          clash={nameClashes[reviewing.elementId]}
          isBusy={isBusy}
          onClose={() => setReviewingId(null)}
          onApprove={approve}
          onReject={reject}
        />
      )}
      <ConfirmDialog confirm={confirm} isBusy={isBusy} onCancel={() => setConfirm(null)} />
      <HistoryDialog
        open={showHistory}
        ticketId={ticket.id}
        timeline={ticket.timeline}
        onClose={() => setShowHistory(false)}
      />
    </div>
  );
};

export default TicketDetail;
