'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { CircleCheck } from 'lucide-react';
import Button from '@/components/Button';
import { useNavigationGuard } from '@/components/NavigationGuard';
import { validateDataset, validateElement } from '../submissionFields';
import { emptyElement } from './AddDataElementSheet';
import ConfirmAddDialog from './ConfirmAddDialog';
import { validateDatasetElements } from './DatasetFormParts';
import { DiscardChangesDialog } from './FormParts';
import { DatasetForm, ElementForm, elementFieldId, focusFirst } from './RecordForms';

const emptyDataset = {
  title: '',
  definition: '',
  aliases: [],
  type: '',
  ownerDivision: '',
  confidentialityLevel: '',
  technicalMetadata: '',
  elements: [],
  newElement: emptyElement, // Typed in the side panel but not added yet
};

const KINDS = [
  { id: 'dataset', label: 'Dataset' },
  { id: 'element', label: 'Data Element' },
];

const isSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const elementCount = (elements) => {
  const created = elements.filter((element) => element.isCustom).length;
  return created > 0 ? `${elements.length}, ${created} of them new` : String(elements.length);
};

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
const ManualEntry = ({ existingElements, archivedNames = [], divisions, options, onAdd }) => {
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
    const errors = { ...validateDataset(dataset), ...validateDatasetElements(dataset, existingElements, archivedNames) };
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
    const errors = validateElement(element, [...existingElements.map(({ name }) => name), ...archivedNames], { canPick: false });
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
    secondary: { label: 'Clear Form', onClick: () => setDiscarding({ proceed: clear }), disabled: !changed[kind], testId: 'clear-form-button' },
    submit: { label: 'Add to Repository', testId: 'add-to-repository-button' },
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
          archivedNames={archivedNames}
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
