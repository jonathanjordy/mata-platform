'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { CircleAlert, CircleCheck } from 'lucide-react';
import Button from '@/components/Button';
import Field from '@/components/Field';
import { useNavigationGuard } from '@/components/NavigationGuard';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { validateDataset, validateElement } from '../submissionFields';
import AddDataElementSheet, { ElementFields, emptyElement } from './AddDataElementSheet';
import {
  AddDataElementButton,
  DatasetElements,
  DatasetFields,
  takenNamesFor,
  validateDatasetElements,
} from './DatasetFormParts';
import { DiscardChangesDialog } from './FormParts';

const emptyDataset = {
  title: '',
  definition: '',
  aliases: [],
  type: '',
  ownerDivision: '',
  confidentialityLevel: '',
  elements: [],
  newElement: emptyElement, // Typed in the side panel but not added yet
};

const KINDS = [
  { id: 'dataset', label: 'Dataset' },
  { id: 'element', label: 'Data Element' },
];

const isSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Focuses the first field with a problem, if there is one. Returns whether there was. */
const focusFirst = (errors, idOf = (key) => key) => {
  const [first] = Object.keys(errors);
  if (first) document.getElementById(idOf(first))?.focus();
  return Boolean(first);
};

const elementCount = (elements) => {
  const created = elements.filter((element) => element.isCustom).length;
  return created > 0 ? `${elements.length}, ${created} of them new` : String(elements.length);
};

/** The card both forms sit in, with their actions in one row at the bottom. */
const FormCard = ({ label, testId, canClear, onClear, onSubmit, children }) => (
  <form
    noValidate
    aria-label={label}
    onSubmit={(event) => {
      event.preventDefault();
      onSubmit();
    }}
    className="mt-6 bg-white border border-gray-200 rounded-lg"
    data-testid={testId}
  >
    <div className="p-6 sm:p-8">{children}</div>
    <div className="flex items-center justify-between gap-3 px-6 sm:px-8 py-4 border-t border-gray-200">
      <Button variant="secondary" onClick={onClear} disabled={!canClear} data-testid="clear-form-button">
        Clear Form
      </Button>
      <Button type="submit" data-testid="add-to-repository-button">
        Add to Repository
      </Button>
    </div>
  </form>
);

const DatasetForm = ({ form, onChange, errors, onErrors, existingElements, divisions, options, ...card }) => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingElement, setEditingElement] = useState(null); // A copy of the new data element being changed
  const addButtonRef = useRef(null);

  const update = (key, value) => {
    onChange((current) => ({ ...current, [key]: value }));
    onErrors((current) => ({ ...current, [key]: undefined }));
  };
  const bind = (key) => ({ id: key, value: form[key], error: errors[key], onChange: (value) => update(key, value) });

  return (
    <>
      <FormCard label="New dataset" testId="manual-dataset-form" {...card}>
        <p className="mb-4 text-xs text-gray-500">Fields marked * are required.</p>
        <section>
          <h2 className="mb-4 text-base font-semibold text-[#1A1A1A]">Dataset Information</h2>
          <DatasetFields bind={bind} divisions={divisions} options={options} />
        </section>
        <section className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-[#1A1A1A]">
                Data Elements
                <span className="text-red-600" aria-hidden="true">
                  {' '}
                  *
                </span>
              </h2>
              <p className="mt-1 text-sm text-gray-600">Pick existing ones or create new ones. New ones are added to the repository too.</p>
            </div>
            {form.elements.length > 0 && <AddDataElementButton ref={addButtonRef} onClick={() => setSheetOpen(true)} />}
          </div>
          <DatasetElements
            elements={form.elements}
            error={errors.elements}
            onAdd={() => setSheetOpen(true)}
            addButtonRef={addButtonRef}
            onRemove={(id) => update('elements', form.elements.filter((element) => element.id !== id))}
            onEdit={(element) => {
              setEditingElement(element);
              setSheetOpen(true);
            }}
            takenNamesFor={(id) => takenNamesFor(id, form, existingElements)}
          />
        </section>
      </FormCard>

      {/* Outside the form: the panel has a form of its own. */}
      <AddDataElementSheet
        key={editingElement ? `edit-${editingElement.id}` : 'add'}
        editing={editingElement !== null}
        open={sheetOpen}
        onOpenChange={(isOpen) => {
          setSheetOpen(isOpen);
          if (!isOpen) setEditingElement(null);
        }}
        returnFocusRef={addButtonRef}
        existingElements={existingElements}
        divisions={divisions}
        options={options}
        addedIds={form.elements.map((element) => element.id)}
        takenNames={takenNamesFor(editingElement?.id, form, existingElements)}
        newElement={editingElement ?? form.newElement}
        onNewElementChange={(newElement) =>
          editingElement ? setEditingElement({ ...newElement, id: editingElement.id }) : update('newElement', newElement)
        }
        onAdd={(added) =>
          update(
            'elements',
            editingElement
              ? form.elements.map((element) => (element.id === added[0].id ? { ...element, ...added[0] } : element))
              : [...form.elements, ...added]
          )
        }
      />
    </>
  );
};

const elementFieldId = (key) => `manual-element-${key}`;

const ElementForm = ({ form, onChange, errors, onErrors, divisions, options, ...card }) => {
  const bind = (key) => ({
    id: elementFieldId(key),
    value: form[key],
    error: errors[key],
    onChange: (value) => {
      onChange((current) => ({ ...current, [key]: value }));
      onErrors((current) => ({ ...current, [key]: undefined }));
    },
  });
  return (
    <FormCard label="New data element" testId="manual-element-form" {...card}>
      <ElementFields bind={bind} divisions={divisions} options={options} />
    </FormCard>
  );
};

/** Asks before adding, because it skips approval. `error` is why the server refused, if it did. */
const ConfirmAddDialog = ({ open, record, error, isBusy, onConfirm, onCancel, addAnotherRef }) => (
  <Dialog open={open} onOpenChange={(isOpen) => !isOpen && !isBusy && onCancel()}>
    <DialogContent
      onCloseAutoFocus={(event) => {
        // Once added, the form and its button are gone: go on to Add Another. On Cancel, focus returns to the form.
        if (!addAnotherRef.current) return;
        event.preventDefault();
        addAnotherRef.current.focus();
      }}
      className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl p-6 sm:p-8 rounded-xl"
      data-testid="confirm-add-dialog"
    >
      <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A] [overflow-wrap:anywhere]">
        Add {record?.name} to the repository?
      </DialogTitle>
      <DialogDescription className="mt-2 text-base leading-relaxed text-gray-600">
        Everyone sees it at once, and nobody is asked to approve it. It names you as its submitter, data steward, data owner
        and metadata specialist.
      </DialogDescription>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mt-6">
        {record?.facts.map(([label, value]) => (
          <Field key={label} label={label}>
            {value}
          </Field>
        ))}
      </dl>
      {error && (
        <p className="flex items-start gap-2 mt-6 text-sm font-medium text-destructive" role="alert" data-testid="confirm-add-error">
          <CircleAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-8">
        <Button variant="secondary" onClick={onCancel} disabled={isBusy} data-testid="confirm-add-cancel">
          Cancel
        </Button>
        <Button onClick={onConfirm} disabled={isBusy} data-testid="confirm-add-button">
          {isBusy ? 'Adding…' : 'Add to Repository'}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);

/** What was added, in place of the form. */
const AddedMessage = ({ record, onView, onAddAnother, addAnotherRef }) => (
  <div className="mt-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-lg" role="status" data-testid="manual-entry-added">
    <CircleCheck className="w-8 h-8 text-[#5A7416]" aria-hidden="true" />
    <h2 className="mt-4 text-2xl font-semibold text-[#1A1A1A] [overflow-wrap:anywhere]">{record.name} is in the repository</h2>
    <p className="mt-2 text-base leading-relaxed text-gray-600">
      Everyone can see it now, with you as its submitter and approver. It is recorded in Approval Management as{' '}
      {record.ticketIds.join(' and ')}.
    </p>
    <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-6">
      <Button variant="secondary" onClick={onView} data-testid="manual-view-record-button">
        {record.kind === 'dataset' ? 'View Dataset' : 'View Data Element'}
      </Button>
      <Button ref={addAnotherRef} onClick={onAddAnother} data-testid="manual-add-another-button">
        Add Another
      </Button>
    </div>
  </div>
);

/**
 * The Admin Panel's Manual Entry section (PRD 6.8): a platform administrator adds a dataset with its data elements, or
 * one data element on its own, straight to the repository, as its submitter and approver (AP-51). The Admin Panel page
 * checks who may open it (AD-1), and `onAdd`, the server action, checks it again. `onAdd({ kind, form })` returns
 * { id, ticketIds } or { error }.
 */
const ManualEntry = ({ existingElements, divisions, options, onAdd }) => {
  const router = useRouter();
  const [kind, setKind] = useState('dataset');
  // Each form keeps what was typed while the other one shows.
  const [dataset, setDataset] = useState(emptyDataset);
  const [element, setElement] = useState(emptyElement);
  const [datasetErrors, setDatasetErrors] = useState({});
  const [elementErrors, setElementErrors] = useState({});
  const [record, setRecord] = useState(null); // What the confirmation is about; kept while it fades out
  const [confirming, setConfirming] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saving, startSaving] = useTransition();
  const [added, setAdded] = useState(false); // While the message about `record` stands in for the form
  const addAnotherRef = useRef(null);
  const [discarding, setDiscarding] = useState(null); // While asking to discard: { proceed }, what comes next

  const changed = { dataset: !isSame(dataset, emptyDataset), element: !isSame(element, emptyElement) };
  const leave = useNavigationGuard(changed.dataset || changed.element, (proceed) => setDiscarding({ proceed }));

  const clear = () => {
    if (kind === 'dataset') {
      setDataset(emptyDataset);
      setDatasetErrors({});
    } else {
      setElement(emptyElement);
      setElementErrors({});
    }
  };

  const confirm = (next) => {
    setRecord({ ...next, kind });
    setSaveError(null);
    setConfirming(true);
  };

  const submitDataset = () => {
    const errors = { ...validateDataset(dataset), ...validateDatasetElements(dataset, existingElements) };
    setDatasetErrors(errors);
    if (focusFirst(errors)) return;
    confirm({
      name: dataset.title.trim(),
      facts: [
        ['Dataset Type', dataset.type],
        ['Data Owner', dataset.ownerDivision],
        ['Confidentiality Level', dataset.confidentialityLevel],
        ['Data Elements', elementCount(dataset.elements)],
      ],
    });
  };

  const submitElement = () => {
    const errors = validateElement(element, existingElements.map(({ name }) => name), { canPick: false });
    setElementErrors(errors);
    if (focusFirst(errors, elementFieldId)) return;
    confirm({
      name: element.name.trim(),
      facts: [
        ['Data Domain', element.dataDomain],
        ['Data Owner', element.dataOwner],
        ['Confidentiality Level', element.confidentialityLevel],
        ['Is PII', element.isPII ? 'Yes' : 'No'],
      ],
    });
  };

  const handleConfirm = () =>
    startSaving(async () => {
      setSaveError(null);
      try {
        const input = kind === 'dataset' ? { kind: 'dataset', form: dataset } : { kind: 'data_element', form: element };
        const { id, ticketIds, error } = await onAdd(input);
        if (error) {
          setSaveError(error);
          return;
        }
        setRecord((current) => ({ ...current, ticketIds, href: `/repository/${kind}/${id}` }));
      } catch {
        setSaveError('It could not be added. Check your connection and try again.');
        return;
      }
      setAdded(true);
      setConfirming(false);
      clear();
      router.refresh(); // So the forms know the new data elements
    });

  const card = {
    divisions,
    options,
    canClear: changed[kind],
    onClear: () => setDiscarding({ proceed: clear }),
  };

  return (
    <div className="mt-8" data-testid="manual-entry">
      <div className="pill-nav" role="group" aria-label="What to add" data-testid="manual-entry-kinds">
        {KINDS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setKind(id);
              setAdded(false);
            }}
            className={kind === id ? 'active' : ''}
            aria-pressed={kind === id}
            data-testid={`manual-entry-${id}`}
          >
            {label}
          </button>
        ))}
      </div>

      {added ? (
        <AddedMessage
          record={record}
          onView={() => leave(record.href)}
          onAddAnother={() => setAdded(false)}
          addAnotherRef={addAnotherRef}
        />
      ) : kind === 'dataset' ? (
        <DatasetForm
          form={dataset}
          onChange={setDataset}
          errors={datasetErrors}
          onErrors={setDatasetErrors}
          existingElements={existingElements}
          onSubmit={submitDataset}
          {...card}
        />
      ) : (
        <ElementForm
          form={element}
          onChange={setElement}
          errors={elementErrors}
          onErrors={setElementErrors}
          onSubmit={submitElement}
          {...card}
        />
      )}

      <ConfirmAddDialog
        open={confirming}
        record={record}
        error={saveError}
        isBusy={saving}
        onConfirm={handleConfirm}
        onCancel={() => setConfirming(false)}
        addAnotherRef={addAnotherRef}
      />
      <DiscardChangesDialog
        open={discarding !== null}
        description="Nothing you typed here is kept, and nothing is added to the repository."
        onDiscard={() => {
          setDiscarding(null);
          discarding.proceed();
        }}
        onKeepEditing={() => setDiscarding(null)}
      />
    </div>
  );
};

export default ManualEntry;
