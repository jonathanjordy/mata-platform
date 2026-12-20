'use client';

import { useMemo, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CircleAlert, CircleCheck, Info, Pencil, Search } from 'lucide-react';
import Button from '@/components/Button';
import { GuardedLink, useNavigationGuard } from '@/components/NavigationGuard';
import NewElementTag from '@/components/NewElementTag';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { DATASET_FIELDS, ELEMENT_FIELDS, fieldChanges, validateDataset, validateElement } from '../submissionFields';
import { emptyElement } from './AddDataElementSheet';
import { validateDatasetElements } from './DatasetFormParts';
import { DiscardChangesDialog } from './FormParts';
import { DatasetForm, ElementForm, elementFieldId, focusFirst } from './RecordForms';

// The Admin Panel's Edit Metadata section (PRD 6.8, AP-53): a platform administrator picks a dataset or data element in
// the repository, changes it in the Manual Entry form, reviews the changes and saves them, without approval.

const BASE = '/admin?section=edit-metadata';
const KINDS = [
  { id: 'dataset', label: 'Dataset', many: 'datasets', list: 'datasets', openEdits: 'dataset', detail: 'Dataset Type' },
  { id: 'element', label: 'Data Element', many: 'data elements', list: 'elements', openEdits: 'data_element', detail: 'Data Type' },
];
const kindOf = (id) => KINDS.find((kind) => kind.id === id) ?? KINDS[0];
const listHref = (kind) => (kind === 'element' ? `${BASE}&kind=element` : BASE);
const editHref = (kind, id) => `${BASE}&kind=${kind}&id=${id}`;
const PAGE = 25; // Rows shown before "Show more"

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

// ---------- Choosing what to edit ----------

/** Every dataset or data element in the repository, searchable by name, each with an Edit button. */
const RecordList = ({ records, initialKind }) => {
  const [kind, setKind] = useState(kindOf(initialKind));
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE);

  const all = records[kind.list];
  const text = query.trim().toLowerCase();
  const matches = all.filter(({ name, owner }) => !text || name.toLowerCase().includes(text) || owner.toLowerCase().includes(text));

  const pickKind = (next) => {
    setKind(next);
    setShown(PAGE);
    // Keeps the choice in the address, so Back from an edit returns to the same list.
    window.history.replaceState(null, '', listHref(next.id));
  };

  return (
    <div className="mt-8" data-testid="edit-metadata-list">
      <div className="pill-nav" role="group" aria-label="What to edit" data-testid="edit-metadata-kinds">
        {KINDS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => pickKind(option)}
            className={kind.id === option.id ? 'active' : ''}
            aria-pressed={kind.id === option.id}
            data-testid={`edit-metadata-kind-${option.id}`}
          >
            {option.label}
          </button>
        ))}
      </div>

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
            data-testid="edit-metadata-search"
          />
        </div>
        <p className="text-sm text-gray-500" aria-live="polite" data-testid="edit-metadata-count">
          {matches.length === all.length ? `${all.length} ${kind.many}` : `Showing ${matches.length} of ${all.length} ${kind.many}`}
        </p>
      </div>

      <div className="relative mt-6 border border-gray-200 rounded-lg overflow-x-auto" data-testid="edit-metadata-table">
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
            {matches.slice(0, shown).map((record) => {
              const waitingIn = records.openEdits[kind.openEdits][record.id];
              return (
                <tr key={record.id} className="hover:bg-gray-50 transition-colors" data-testid={`edit-metadata-row-${record.id}`}>
                  <td className="px-6 py-4 min-w-56">
                    <p className="text-sm font-medium text-[#1A1A1A] break-words">{record.name}</p>
                    {waitingIn && <p className="mt-0.5 text-xs text-gray-500">Changes waiting for approval in {waitingIn}</p>}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">{record.detail}</td>
                  <td className="px-6 py-4 min-w-44 text-sm text-gray-600">{record.owner}</td>
                  <td className="px-6 py-4 whitespace-nowrap"><ConfidentialityBadge level={record.confidentialityLevel} /></td>
                  <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">{record.lastUpdated}</td>
                  <td className="px-6 py-4 text-right">
                    {waitingIn ? (
                      <Button variant="secondary" disabled aria-label={`Edit ${record.name}: changes are waiting for approval in ${waitingIn}`} data-testid={`edit-record-${record.id}`}>
                        <Pencil className="w-4 h-4 text-gray-500" aria-hidden="true" />
                        Edit
                      </Button>
                    ) : (
                      <Link
                        href={editHref(kind.id, record.id)}
                        className="inline-flex items-center justify-center gap-2 h-12 px-6 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] whitespace-nowrap hover:bg-gray-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129]"
                        aria-label={`Edit ${record.name}`}
                        data-testid={`edit-record-${record.id}`}
                      >
                        <Pencil className="w-4 h-4 text-gray-500" aria-hidden="true" />
                        Edit
                      </Link>
                    )}
                  </td>
                </tr>
              );
            })}
            {matches.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-sm text-gray-500">
                  {all.length === 0 ? `The repository has no ${kind.many} yet.` : `No ${kind.many} match “${query.trim()}”.`}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {matches.length > shown && (
        <div className="mt-6 text-center">
          <Button variant="secondary" onClick={() => setShown((current) => current + PAGE)} data-testid="edit-metadata-show-more">
            Show {Math.min(PAGE, matches.length - shown)} More
          </Button>
        </div>
      )}
    </div>
  );
};

// ---------- Reviewing the changes ----------

/** Each changed field, as the repository has it now and after saving. */
const ChangeList = ({ changes }) => (
  <ul className="border border-gray-200 rounded-lg divide-y divide-gray-200 overflow-hidden" data-testid="edit-review-changes">
    {changes.map(({ field, label, before, after }) => (
      <li key={field} className="grid grid-cols-1 sm:grid-cols-[10rem_minmax(0,1fr)_minmax(0,1fr)] gap-x-6 gap-y-2 p-4" data-testid={`edit-review-change-${field}`}>
        <p className="text-sm font-medium text-[#1A1A1A]">{label}</p>
        <div className="min-w-0">
          <p className="text-xs font-medium text-gray-500">Now</p>
          <p className="mt-0.5 text-sm text-gray-600 whitespace-pre-line [overflow-wrap:anywhere]">{before || 'Empty'}</p>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-gray-500">After saving</p>
          <p className="mt-0.5 text-sm font-medium text-[#1A1A1A] whitespace-pre-line [overflow-wrap:anywhere]">{after || 'Empty'}</p>
        </div>
      </li>
    ))}
  </ul>
);

const ReviewGroup = ({ title, testId, children }) => (
  <section className="mt-6 first:mt-0" data-testid={testId}>
    <h3 className="mb-3 text-base font-semibold text-[#1A1A1A]">{title}</h3>
    {children}
  </section>
);

const NameList = ({ elements, testId }) => (
  <ul className="border border-gray-200 rounded-lg divide-y divide-gray-100" data-testid={testId}>
    {elements.map((element) => (
      <li key={element.id} className="flex flex-wrap items-center gap-2 px-4 py-3 text-sm text-[#1A1A1A]">
        <span className="[overflow-wrap:anywhere]">{element.name}</span>
        {element.isCustom && <NewElementTag testId={`edit-review-new-${element.id}`} />}
      </li>
    ))}
  </ul>
);

/**
 * The Review pop-up: every change, then Confirm and Save Metadata. `review` is { name, changes, added, removed,
 * usedIn }; `error` is why the server refused, if it did.
 */
const ReviewDialog = ({ open, review, error, isBusy, onConfirm, onCancel, afterSaveRef }) => (
  <Dialog open={open} onOpenChange={(isOpen) => !isOpen && !isBusy && onCancel()}>
    <DialogContent
      onCloseAutoFocus={(event) => {
        // Once saved, the form is gone: go on to the message. Otherwise focus returns to Review.
        if (!afterSaveRef.current) return;
        event.preventDefault();
        afterSaveRef.current.focus();
      }}
      className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-3xl max-h-[85dvh] p-0 rounded-xl"
      data-testid="edit-review-dialog"
    >
      <div className="px-6 sm:px-8 pt-6 sm:pt-8">
        <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A] [overflow-wrap:anywhere]">
          Review your changes to {review?.name}
        </DialogTitle>
        <DialogDescription className="mt-2 text-base leading-relaxed text-gray-600">
          They are saved at once, without approval, and everyone sees them. The approval stays as it is, and you become the submitter.
        </DialogDescription>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-8 py-6">
        {review?.changes.length > 0 && (
          <ReviewGroup title="Changed Fields" testId="edit-review-fields">
            <ChangeList changes={review.changes} />
          </ReviewGroup>
        )}
        {review?.added.length > 0 && (
          <ReviewGroup title="Data Elements Added" testId="edit-review-added">
            <NameList elements={review.added} testId="edit-review-added-list" />
            {review.added.some(({ isCustom }) => isCustom) && (
              <p className="mt-2 text-xs text-gray-500">New ones are added to the repository too, with you as their submitter and approver.</p>
            )}
          </ReviewGroup>
        )}
        {review?.removed.length > 0 && (
          <ReviewGroup title="Data Elements Removed" testId="edit-review-removed">
            <NameList elements={review.removed} testId="edit-review-removed-list" />
            <p className="mt-2 text-xs text-gray-500">They stay in the repository; only this dataset stops listing them.</p>
          </ReviewGroup>
        )}
        {review?.usedIn?.length > 0 && (
          <div className="mt-6">
            <Notice testId="edit-review-used-in">
              The change shows in every dataset that uses this data element: {review.usedIn.map(({ name }) => name).join(', ')}.
            </Notice>
          </div>
        )}
        {error && (
          <p className="flex items-start gap-2 mt-6 text-sm font-medium text-destructive" role="alert" data-testid="edit-review-error">
            <CircleAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 px-6 sm:px-8 py-4 border-t border-gray-200">
        <Button variant="secondary" onClick={onCancel} disabled={isBusy} data-testid="edit-review-cancel">
          Keep Editing
        </Button>
        <Button onClick={onConfirm} disabled={isBusy} data-testid="edit-review-confirm">
          {isBusy ? 'Saving…' : 'Confirm and Save Metadata'}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);

// ---------- Editing one record ----------

/** What a dataset edit changes: its fields, and the data elements it gains and loses. */
const datasetReview = (before, form) => {
  const beforeIds = before.elements.map(({ id }) => id);
  const afterIds = form.elements.filter(({ isCustom }) => !isCustom).map(({ id }) => id);
  return {
    name: before.title,
    changes: fieldChanges(before, form, DATASET_FIELDS),
    added: form.elements.filter((element) => element.isCustom || !beforeIds.includes(element.id)),
    removed: before.elements.filter(({ id }) => !afterIds.includes(id)),
  };
};

/** What was saved, in place of the form. */
const SavedMessage = ({ saved, kind, messageRef }) => (
  <div className="mt-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-lg" role="status" data-testid="edit-metadata-saved">
    <CircleCheck className="w-8 h-8 text-[#5A7416]" aria-hidden="true" />
    <h2 ref={messageRef} tabIndex={-1} className="mt-4 text-2xl font-semibold text-[#1A1A1A] outline-none [overflow-wrap:anywhere]">
      {saved.name} is saved
    </h2>
    <p className="mt-2 text-base leading-relaxed text-gray-600">
      Everyone sees the change now. Its approval stays as it was, and you are named as its submitter.
      {saved.ticketIds.length > 0 && ` Its new data elements are recorded in Approval Management as ${saved.ticketIds.join(' and ')}.`}
    </p>
    <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-6">
      <Link href={`/repository/${kind.id}/${saved.id}`} className="inline-flex items-center justify-center gap-2 h-12 px-6 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 transition-colors" data-testid="edit-metadata-view-record">
        View {kind.label}
      </Link>
      <Link href={listHref(kind.id)} className="inline-flex items-center justify-center gap-2 h-12 px-6 bg-[#A7D129] rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-[#96BD24] transition-colors" data-testid="edit-metadata-edit-another">
        Edit Another
      </Link>
    </div>
  </div>
);

/**
 * One record in the Manual Entry form, prefilled. `record` is { id, name, form } from getDatasetForEdit, or for a data
 * element getDataElementForEdit's { id, name, form, usedInDatasets, takenNames }.
 */
const RecordEditor = ({ kind, record, existingElements, archivedNames, divisions, options, onSave }) => {
  const router = useRouter();
  const initial = useMemo(
    () => (kind.id === 'dataset' ? { ...record.form, newElement: emptyElement } : record.form),
    [kind.id, record.form],
  );
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null); // A problem with the whole form, such as nothing changed
  const [review, setReview] = useState(null);
  const [reviewing, setReviewing] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saving, startSaving] = useTransition();
  const [saved, setSaved] = useState(null); // { id, name, ticketIds } once saved
  const [discarding, setDiscarding] = useState(null); // While asking to discard: { proceed }
  const savedRef = useRef(null);

  const unsaved = saved === null && JSON.stringify(form) !== JSON.stringify(initial);
  const leave = useNavigationGuard(unsaved, (proceed) => setDiscarding({ proceed }));

  const handleReview = () => {
    setMessage(null);
    let found;
    let next;
    if (kind.id === 'dataset') {
      found = { ...validateDataset(form), ...validateDatasetElements(form, existingElements, archivedNames) };
      next = datasetReview(record.form, form);
    } else {
      found = validateElement(form, record.takenNames, { canPick: false });
      next = { name: record.form.name, changes: fieldChanges(record.form, form, ELEMENT_FIELDS), added: [], removed: [], usedIn: record.usedInDatasets };
    }
    setErrors(found);
    if (focusFirst(found, kind.id === 'dataset' ? undefined : elementFieldId)) return;
    if (next.changes.length + next.added.length + next.removed.length === 0) {
      setMessage('Nothing has changed yet. Change something before reviewing.');
      return;
    }
    setReview(next);
    setSaveError(null);
    setReviewing(true);
  };

  const handleConfirm = () =>
    startSaving(async () => {
      setSaveError(null);
      try {
        const { newElement, ...rest } = form; // eslint-disable-line no-unused-vars -- the side panel's unsent text
        const input = { kind: kind.id === 'dataset' ? 'dataset' : 'data_element', id: record.id, form: kind.id === 'dataset' ? rest : form };
        const result = await onSave(input);
        if (result.error) {
          setSaveError(result.error);
          return;
        }
        setSaved({ id: result.id, name: (kind.id === 'dataset' ? form.title : form.name).trim(), ticketIds: result.ticketIds ?? [] });
      } catch {
        setSaveError('The changes could not be saved. Check your connection and try again.');
        return;
      }
      setReviewing(false);
      router.refresh(); // So the list and the forms show the change
    });

  const card = {
    divisions,
    options,
    message,
    secondary: { label: 'Cancel', onClick: () => leave(listHref(kind.id)), testId: 'edit-metadata-cancel' },
    submit: { label: 'Review', testId: 'edit-metadata-review' },
    onSubmit: handleReview,
  };
  const clearMessage = (update) => (value) => {
    setMessage(null);
    update(value);
  };

  return (
    <div className="mt-8" data-testid="edit-metadata-editor">
      <BackLink kind={kind} onClick={() => leave(listHref(kind.id))} />
      {saved ? (
        <SavedMessage saved={saved} kind={kind} messageRef={savedRef} />
      ) : (
        <>
          <h2 className="mt-4 text-2xl font-semibold text-[#1A1A1A] [overflow-wrap:anywhere]" data-testid="edit-metadata-record-name">
            {record.name}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {kind.label}. Change what needs changing, then review your changes before saving them.
          </p>
          {kind.id === 'dataset' ? (
            <DatasetForm
              label={`Edit ${record.name}`}
              form={form}
              onChange={clearMessage(setForm)}
              errors={errors}
              onErrors={setErrors}
              existingElements={existingElements}
              archivedNames={archivedNames}
              {...card}
            />
          ) : (
            <ElementForm label={`Edit ${record.name}`} form={form} onChange={clearMessage(setForm)} errors={errors} onErrors={setErrors} {...card} />
          )}
        </>
      )}

      <ReviewDialog
        open={reviewing}
        review={review}
        error={saveError}
        isBusy={saving}
        onConfirm={handleConfirm}
        onCancel={() => setReviewing(false)}
        afterSaveRef={savedRef}
      />
      <DiscardChangesDialog
        open={discarding !== null}
        description="Nothing you changed here is saved, and the repository keeps the record as it is."
        onDiscard={() => {
          setDiscarding(null);
          discarding.proceed();
        }}
        onKeepEditing={() => setDiscarding(null)}
      />
    </div>
  );
};

const BackLink = ({ kind, onClick }) => {
  const className =
    'inline-flex items-center gap-2 h-11 -ml-2 px-2 rounded-lg text-sm font-medium text-gray-600 hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors';
  const content = (
    <>
      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
      All {kind.many}
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className={className} data-testid="edit-metadata-back">
      {content}
    </button>
  ) : (
    <GuardedLink href={listHref(kind.id)} className={className} data-testid="edit-metadata-back">
      {content}
    </GuardedLink>
  );
};

/**
 * The Edit Metadata section (PRD 6.8, AP-53). Without `editing` it lists `records`, from getRecordsToEdit, starting on
 * `initialKind` (dataset or element). With `editing` { kind, record, waitingIn } it edits that record: `record` is null
 * if it isn't in the repository, and `waitingIn` names the ticket of changes already waiting for approval, which keeps
 * it from being edited here (AP-44). `onSave({ kind, id, form })`, the server action, returns { id, ticketIds } or
 * { error }; it checks again who may edit (AD-1).
 */
const EditMetadata = ({ records, initialKind, editing, existingElements, archivedNames = [], divisions, options, onSave }) => {
  if (!editing) return <RecordList records={records} initialKind={initialKind} />;

  const kind = kindOf(editing.kind);
  if (!editing.record || editing.waitingIn) {
    return (
      <div className="mt-8" data-testid="edit-metadata-unavailable">
        <BackLink kind={kind} />
        <div className="mt-4">
          {editing.record ? (
            <Notice testId="edit-metadata-waiting">
              <span className="font-medium text-[#1A1A1A]">{editing.record.name} has changes waiting for approval</span> in{' '}
              <Link
                href={`/approval-management/${editing.waitingIn}`}
                className="font-medium text-[#1A1A1A] underline decoration-2 decoration-[#A7D129] underline-offset-4 hover:decoration-[#96BD24]"
                data-testid="edit-metadata-waiting-ticket"
              >
                {editing.waitingIn}
              </Link>
              . Saving here would be undone when that ticket is approved, so it can be edited again once the ticket is approved, archived
              or cancelled.
            </Notice>
          ) : (
            <Notice tone="problem" testId="edit-metadata-missing">
              This {kind.label.toLowerCase()} is not in the repository. Choose another one from the list.
            </Notice>
          )}
        </div>
      </div>
    );
  }

  return (
    <RecordEditor
      key={`${kind.id}-${editing.record.id}`}
      kind={kind}
      record={editing.record}
      existingElements={existingElements}
      archivedNames={archivedNames}
      divisions={divisions}
      options={options}
      onSave={onSave}
    />
  );
};

export default EditMetadata;
