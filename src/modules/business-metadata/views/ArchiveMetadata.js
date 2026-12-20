'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Archive, ArchiveRestore, CircleAlert, CircleCheck, Eye, Info, Search, Trash2 } from 'lucide-react';
import Button from '@/components/Button';
import RowMenu from '@/components/RowMenu';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

// The Admin Panel's Archive Metadata section (PRD 6.8, AP-54): every dataset and data element in the repository,
// archived ones marked, each with a menu to view it, archive or unarchive it, or delete an archived one for good.

const BASE = '/admin?section=archive-metadata';
const KINDS = [
  { id: 'dataset', label: 'Dataset', many: 'datasets', list: 'datasets', type: 'dataset', path: 'dataset', detail: 'Dataset Type' },
  { id: 'element', label: 'Data Element', many: 'data elements', list: 'elements', type: 'data_element', path: 'element', detail: 'Data Type' },
];
const kindOf = (id) => KINDS.find((kind) => kind.id === id) ?? KINDS[0];
const STATUSES = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'archived', label: 'Archived' },
];
const PAGE = 25; // Rows shown before "Show more"

const plural = (count, word, many = `${word}s`) => `${count} ${count === 1 ? word : many}`;
/** Names in a sentence: "A", "A and B", "A, B and C". */
const listOf = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

const ConfidentialityBadge = ({ level }) => <span className={`badge badge-c${level.slice(-1)}`}>{level}</span>;

const Notice = ({ tone = 'info', testId, children }) => {
  const Icon = tone === 'problem' ? CircleAlert : Info;
  return (
    <div className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg text-sm leading-relaxed text-gray-700" data-testid={testId}>
      <Icon className={`w-5 h-5 shrink-0 ${tone === 'problem' ? 'text-destructive' : 'text-gray-500'}`} aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
};

/** What the last action did, above the list. */
const ActionMessage = ({ message }) => (
  <div aria-live="polite">
    {message && (
      <p
        className={`flex items-start gap-2 mt-6 text-sm font-medium ${message.tone === 'success' ? 'text-gray-900' : 'text-destructive'}`}
        data-testid="archive-metadata-message"
      >
        {message.tone === 'success' ? (
          <CircleCheck className="w-5 h-5 shrink-0 text-[#5A7416]" aria-hidden="true" />
        ) : (
          <CircleAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
        )}
        {message.text}
      </p>
    )}
  </div>
);

// ---------- What each action says before it happens ----------

/** The archive confirmation for `record`: what leaves, and what stays. */
const archiveText = (kind, record) => {
  const lines = [
    'It leaves the Metadata Repository, Search and every form, so nobody can find, pick or edit it. Its page still opens, marked Archived, and you can unarchive it at any time.',
  ];
  if (kind.id === 'dataset') {
    if (record.elementCount === 1) lines.push('Its data element stays in the repository as it is.');
    else if (record.elementCount > 1) lines.push(`Its ${record.elementCount} data elements stay in the repository as they are.`);
  } else {
    const active = record.usedIn.filter(({ archived }) => !archived);
    if (active.length === 1) lines.push(`${active[0].name}, the dataset that lists it, keeps it, marked Archived.`);
    else if (active.length) lines.push(`The ${active.length} datasets that list it keep it, marked Archived: ${listOf(active.map(({ name }) => name))}.`);
    lines.push('Its name stays taken: no new data element can use it while it is archived.');
  }
  return lines;
};

/** The delete confirmation for `record`: what goes, what stays, and what it leaves behind. */
const deleteText = (kind, record) => {
  const lines = [];
  if (kind.id === 'dataset') {
    lines.push(
      record.elementCount > 0
        ? `It is removed from the repository. Its ${record.elementCount === 1 ? 'data element stays' : `${record.elementCount} data elements stay`} in the repository.`
        : 'It is removed from the repository.',
    );
  } else if (record.usedIn.length === 1) {
    lines.push(`It is removed from the repository and taken out of ${record.usedIn[0].name}, the dataset that lists it. Its name can be used again.`);
  } else if (record.usedIn.length) {
    lines.push(`It is removed from the repository and taken out of the ${record.usedIn.length} datasets that list it: ${listOf(record.usedIn.map(({ name }) => name))}. Its name can be used again.`);
  } else {
    lines.push('It is removed from the repository. No dataset lists it. Its name can be used again.');
  }
  lines.push('Tables and columns linked to it in the Data Catalog lose that link. Its tickets stay in Approval Management, which names it as deleted.');
  return lines;
};

// ---------- Dialogs ----------

const DialogShell = ({ open, title, description, isBusy, onCancel, testId, children }) => (
  <Dialog open={open} onOpenChange={(isOpen) => !isOpen && !isBusy && onCancel()}>
    <DialogContent className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl max-h-[85dvh] p-0 rounded-xl overflow-hidden" data-testid={testId}>
      <div className="px-6 sm:px-8 pt-6 sm:pt-8">
        <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A] [overflow-wrap:anywhere]">{title}</DialogTitle>
        <DialogDescription className="mt-2 text-base leading-relaxed text-gray-600">{description}</DialogDescription>
      </div>
      {children}
    </DialogContent>
  </Dialog>
);

const DialogError = ({ error, testId }) =>
  error && (
    <p className="flex items-start gap-2 text-sm font-medium text-destructive" role="alert" data-testid={testId}>
      <CircleAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
      {error}
    </p>
  );

/** Asks before archiving or unarchiving: `confirm` is { action, kind, record }. */
const StatusDialog = ({ confirm, error, isBusy, onConfirm, onCancel }) => {
  const isArchive = confirm?.action === 'archive';
  const lines = confirm ? (isArchive ? archiveText(confirm.kind, confirm.record) : null) : null;
  return (
    <DialogShell
      open={Boolean(confirm)}
      title={confirm && `${isArchive ? 'Archive' : 'Unarchive'} ${confirm.record.name}?`}
      description={
        isArchive
          ? 'It is archived at once, without approval.'
          : 'It comes back to the Metadata Repository, Search and forms as it was before, at once and without approval.'
      }
      isBusy={isBusy}
      onCancel={onCancel}
      testId="archive-status-dialog"
    >
      <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-8 py-6 space-y-4">
        {lines && (
          <ul className="space-y-2 text-sm leading-relaxed text-gray-700 list-disc pl-5" data-testid="archive-status-effects">
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        <DialogError error={error} testId="archive-status-error" />
      </div>
      <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 px-6 sm:px-8 py-4 border-t border-gray-200">
        <Button variant="secondary" onClick={onCancel} disabled={isBusy} data-testid="archive-status-cancel">
          Cancel
        </Button>
        <Button onClick={onConfirm} disabled={isBusy} data-testid="archive-status-confirm">
          {isBusy ? (isArchive ? 'Archiving…' : 'Unarchiving…') : isArchive ? 'Archive' : 'Unarchive'}
        </Button>
      </div>
    </DialogShell>
  );
};

/**
 * Asks before deleting an archived record for good: `confirm` is { kind, record }. The full name has to be typed first;
 * a name that doesn't match is pointed out when Delete Permanently is pressed.
 */
const DeleteDialog = ({ confirm, error, isBusy, onConfirm, onCancel }) => {
  const [typed, setTyped] = useState('');
  const [mismatch, setMismatch] = useState(false);
  const record = confirm?.record;
  const emptied = record?.usedIn?.filter(({ onlyElement }) => onlyElement) ?? [];

  const close = () => {
    setTyped('');
    setMismatch(false);
    onCancel();
  };
  const submit = (event) => {
    event.preventDefault();
    if (typed.trim() !== record.name.trim()) {
      setMismatch(true);
      document.getElementById('delete-confirm-name')?.focus();
      return;
    }
    onConfirm(typed);
  };

  return (
    <DialogShell
      open={Boolean(confirm)}
      title={record && `Delete ${record.name} permanently?`}
      description="This can't be undone. Unarchive it instead if it may be needed again."
      isBusy={isBusy}
      onCancel={close}
      testId="delete-metadata-dialog"
    >
      <form noValidate onSubmit={submit} className="flex flex-col min-h-0">
        <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-8 py-6 space-y-6">
          {record && (
            <ul className="space-y-2 text-sm leading-relaxed text-gray-700 list-disc pl-5" data-testid="delete-metadata-effects">
              {deleteText(confirm.kind, record).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
          {emptied.length > 0 && (
            <Notice tone="problem" testId="delete-metadata-emptied">
              <span className="font-medium text-[#1A1A1A]">
                {listOf(emptied.map(({ name }) => name))} {emptied.length === 1 ? 'lists' : 'list'} no other data element, so{' '}
                {emptied.length === 1 ? 'it is' : 'they are'} left with none.
              </span>
            </Notice>
          )}
          <div>
            <label htmlFor="delete-confirm-name" className="block text-sm font-medium text-[#1A1A1A]">
              Type <span className="font-semibold [overflow-wrap:anywhere]">{record?.name}</span> to confirm
              <span className="text-destructive"> *</span>
            </label>
            <input
              id="delete-confirm-name"
              type="text"
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value);
                setMismatch(false);
              }}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={mismatch}
              aria-describedby={mismatch ? 'delete-confirm-name-error' : undefined}
              className={`mt-2 w-full h-12 px-4 bg-white border rounded-lg text-base sm:text-sm text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent transition-colors ${
                mismatch ? 'border-destructive' : 'border-gray-200 hover:border-gray-300'
              }`}
              data-testid="delete-metadata-name-input"
            />
            {mismatch && (
              <p id="delete-confirm-name-error" className="flex items-center gap-1.5 mt-2 text-xs text-destructive" data-testid="delete-metadata-name-error">
                <CircleAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                Type the full name exactly as shown, with the same capitals.
              </p>
            )}
          </div>
          <DialogError error={error} testId="delete-metadata-error" />
        </div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 px-6 sm:px-8 py-4 border-t border-gray-200">
          <Button variant="secondary" onClick={close} disabled={isBusy} data-testid="delete-metadata-cancel">
            Cancel
          </Button>
          <Button type="submit" disabled={isBusy} data-testid="delete-metadata-confirm">
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            {isBusy ? 'Deleting…' : 'Delete Permanently'}
          </Button>
        </div>
      </form>
    </DialogShell>
  );
};

// ---------- The list ----------

/**
 * PRD 6.8, AP-54. `records` is getRecordsToArchive's { datasets, elements, openEdits, waitingPicks }; `initialKind` is
 * dataset or element. `onArchive`, `onUnarchive` and `onDelete` are the server actions, each given { kind, id } (and
 * `confirmName` to delete); each returns { error } or what it did, and checks again who may do it.
 */
const ArchiveMetadata = ({ records, initialKind, onArchive, onUnarchive, onDelete }) => {
  const router = useRouter();
  const [kind, setKind] = useState(kindOf(initialKind));
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [shown, setShown] = useState(PAGE);
  const [confirm, setConfirm] = useState(null); // { action, kind, record }
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [isBusy, startTransition] = useTransition();

  const all = records[kind.list];
  const archivedCount = all.filter(({ archive }) => archive).length;
  const text = query.trim().toLowerCase();
  const matches = all.filter(
    (record) =>
      (status === 'all' || (status === 'archived') === Boolean(record.archive)) &&
      (!text || record.name.toLowerCase().includes(text) || record.owner.toLowerCase().includes(text)),
  );
  const isNarrowed = matches.length !== all.length;

  const pickKind = (next) => {
    setKind(next);
    setShown(PAGE);
    // Keeps the choice in the address, so a reload returns to the same list.
    window.history.replaceState(null, '', next.id === 'element' ? `${BASE}&kind=element` : BASE);
  };

  const ask = (action, record) => {
    setError(null);
    setConfirm({ action, kind, record });
  };
  const cancel = () => {
    setConfirm(null);
    setError(null);
  };

  const run = (confirmName) => {
    const { action, kind: target, record } = confirm;
    const input = { kind: target.type, id: record.id, ...(action === 'delete' && { confirmName }) };
    const call = { archive: onArchive, unarchive: onUnarchive, delete: onDelete }[action];
    startTransition(async () => {
      const result = (await call(input)) ?? {};
      if (result.error) {
        setError(result.error);
        return;
      }
      setConfirm(null);
      const done = { archive: 'is archived', unarchive: 'is back in the Metadata Repository', delete: 'is deleted permanently' }[action];
      const emptied = result.emptied?.length ? ` ${listOf(result.emptied)} ${result.emptied.length === 1 ? 'has' : 'have'} no data elements left.` : '';
      setMessage({ tone: 'success', text: `${record.name} ${done}.${emptied}` });
      router.refresh();
    });
  };

  /** The row menu: View, then Archive; or for an archived record View, Unarchive and Delete Permanently. */
  const actionsFor = (record) => {
    const view = {
      id: 'view',
      label: 'View',
      hint: 'Opens its page in a new tab',
      icon: Eye,
      onSelect: () => window.open(`/repository/${kind.path}/${record.id}`, '_blank', 'noopener'),
    };
    if (!record.archive) {
      const waitingIn = records.openEdits[kind.type][record.id];
      return [
        view,
        {
          id: 'archive',
          label: 'Archive',
          hint: waitingIn ? `Changes are waiting for approval in ${waitingIn}` : 'Takes it out of use; you can bring it back',
          icon: Archive,
          disabled: Boolean(waitingIn),
          onSelect: () => ask('archive', record),
        },
      ];
    }
    const pickedIn = kind.id === 'element' ? records.waitingPicks[record.id] : null;
    return [
      view,
      { id: 'unarchive', label: 'Unarchive', hint: 'Brings it back as it was', icon: ArchiveRestore, onSelect: () => ask('unarchive', record) },
      {
        id: 'delete',
        label: 'Delete Permanently',
        hint: pickedIn ? `${pickedIn}, waiting for approval, adds it to a dataset` : "Removes it for good; can't be undone",
        icon: Trash2,
        tone: 'danger',
        disabled: Boolean(pickedIn),
        onSelect: () => ask('delete', record),
      },
    ];
  };

  return (
    <div className="mt-8" data-testid="archive-metadata-list">
      <div className="pill-nav" role="group" aria-label="What to show" data-testid="archive-metadata-kinds">
        {KINDS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => pickKind(option)}
            className={kind.id === option.id ? 'active' : ''}
            aria-pressed={kind.id === option.id}
            data-testid={`archive-metadata-kind-${option.id}`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <ActionMessage message={message} />

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mt-6">
        <div className="relative flex-1 min-w-0 sm:max-w-sm">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setShown(PAGE);
            }}
            placeholder="Search by name or data owner"
            aria-label={`Search ${kind.many}`}
            className="w-full h-12 pl-12 pr-4 bg-white border border-gray-200 rounded-lg text-base sm:text-sm text-[#1A1A1A] placeholder:text-gray-500 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent transition-colors"
            data-testid="archive-metadata-search"
          />
        </div>
        <label className="flex items-center gap-3 text-sm font-medium text-[#1A1A1A]">
          Status
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setShown(PAGE);
            }}
            className="h-12 pl-4 pr-10 bg-white border border-gray-200 rounded-lg text-sm text-[#1A1A1A] hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent transition-colors"
            data-testid="archive-metadata-status"
          >
            {STATUSES.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <p className="text-sm text-gray-500 sm:ml-auto" aria-live="polite" data-testid="archive-metadata-count">
          {isNarrowed ? `Showing ${matches.length} of ${plural(all.length, kind.many.slice(0, -1), kind.many)}` : plural(all.length, kind.many.slice(0, -1), kind.many)}
          {archivedCount > 0 && `, ${archivedCount} archived`}
        </p>
      </div>

      <div className="relative mt-6 border border-gray-200 rounded-lg overflow-x-auto" data-testid="archive-metadata-table">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr className="text-left text-xs font-semibold text-gray-500 whitespace-nowrap">
              <th scope="col" className="px-6 py-3">Name</th>
              <th scope="col" className="px-6 py-3">{kind.detail}</th>
              <th scope="col" className="px-6 py-3">Data Owner</th>
              <th scope="col" className="px-6 py-3">Confidentiality</th>
              <th scope="col" className="px-6 py-3">Last Updated</th>
              <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {matches.slice(0, shown).map((record) => (
              <tr key={record.id} className="hover:bg-gray-50 transition-colors" data-testid={`archive-metadata-row-${record.id}`}>
                {/* An archived record is marked by a gray bar along its row's edge and, under its name, when and by whom. */}
                <td
                  className={`relative px-6 py-4 min-w-56 ${
                    record.archive ? 'before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-gray-300' : ''
                  }`}
                >
                  <p className={`text-sm font-medium break-words ${record.archive ? 'text-gray-600' : 'text-[#1A1A1A]'}`}>{record.name}</p>
                  {record.archive && (
                    <p className="flex items-start gap-1.5 mt-1 text-xs text-gray-500" data-testid={`archived-marker-${record.id}`}>
                      <Archive className="w-3.5 h-3.5 mt-px shrink-0" aria-hidden="true" />
                      <span>
                        Archived {record.archive.date}
                        {record.archive.by && ` by ${record.archive.by}`}
                      </span>
                    </p>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">{record.detail}</td>
                <td className="px-6 py-4 min-w-44 text-sm text-gray-600">{record.owner}</td>
                <td className="px-6 py-4 whitespace-nowrap"><ConfidentialityBadge level={record.confidentialityLevel} /></td>
                <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">{record.lastUpdated}</td>
                <td className="px-6 py-4 text-right">
                  <RowMenu label={`Actions for ${record.name}`} actions={actionsFor(record)} testId={`archive-metadata-actions-${record.id}`} />
                </td>
              </tr>
            ))}
            {matches.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-sm text-gray-500">
                  {all.length === 0
                    ? `The repository has no ${kind.many} yet.`
                    : text
                      ? `No ${status === 'all' ? '' : `${status} `}${kind.many} match “${query.trim()}”.`
                      : `No ${kind.many} are ${status}.`}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {matches.length > shown && (
        <div className="mt-6 text-center">
          <Button variant="secondary" onClick={() => setShown((current) => current + PAGE)} data-testid="archive-metadata-show-more">
            Show {Math.min(PAGE, matches.length - shown)} More
          </Button>
        </div>
      )}

      <StatusDialog
        confirm={confirm?.action === 'delete' ? null : confirm}
        error={error}
        isBusy={isBusy}
        onConfirm={() => run()}
        onCancel={cancel}
      />
      <DeleteDialog
        key={confirm?.action === 'delete' ? `${confirm.kind.id}-${confirm.record.id}` : 'closed'}
        confirm={confirm?.action === 'delete' ? confirm : null}
        error={error}
        isBusy={isBusy}
        onConfirm={run}
        onCancel={cancel}
      />
    </div>
  );
};

export default ArchiveMetadata;
