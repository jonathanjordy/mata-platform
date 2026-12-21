import { CircleAlert, Plus } from 'lucide-react';
import Button from '@/components/Button';
import { SelectField, TagField, TextAreaField, TextField } from '@/components/FormFields';
import { validateElement } from '../submissionFields';
import ElementsTable from './ElementsTable';

// The parts of a dataset form, shared by Add Metadata (and its edits) and Manual Entry, so both ask for the same
// things and check them the same way.

/**
 * The names a new data element can't take (PRD AP-49): every other data element in the repository and in the form, and
 * `archivedNames`, archived ones as getArchivedElementNames gives them (AP-54), so the message can say they're archived.
 */
export const takenNamesFor = (id, form, existingElements, archivedNames = []) => [
  ...[...existingElements, ...form.elements.filter((element) => element.isCustom)]
    .filter((element) => element.id !== id)
    .map(({ name }) => name),
  ...archivedNames,
];

/** The problem with the dataset's data elements, as { elements: message }, or {}. */
export const validateDatasetElements = (form, existingElements = [], archivedNames = []) => {
  const unavailable = form.elements.find((element) => element.unavailable);
  const unfinished = form.elements.find(
    (element) =>
      element.isCustom &&
      Object.keys(validateElement(element, takenNamesFor(element.id, form, existingElements, archivedNames))).length > 0
  );
  if (form.elements.length === 0) return { elements: 'Add at least one data element to continue.' };
  if (unavailable) {
    return { elements: `${unavailable.name} ${unavailable.archived ? 'is archived' : 'is no longer available'}. Remove it to continue.` };
  }
  if (unfinished) return { elements: `${unfinished.name} needs fixing. Edit it to see what is missing.` };
  return {};
};

/** Every field of a dataset. `bind(key)` gives each field its id, value, error and onChange. */
export const DatasetFields = ({ bind, divisions, options }) => (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
    <TextField
      {...bind('title')}
      label="Dataset Title"
      required
      placeholder="Daily Transaction Log"
      className="col-span-full"
      testId="dataset-title-input"
    />
    <SelectField
      {...bind('type')}
      label="Dataset Type"
      required
      placeholder="Select type"
      options={options.datasetTypes}
      testId="dataset-type-select"
    />
    <SelectField
      {...bind('ownerDivision')}
      label="Data Owner"
      required
      placeholder="Select division"
      options={divisions.filter((division) => division.canOwnData).map((division) => division.name)}
      testId="owner-division-select"
    />
    <SelectField
      {...bind('confidentialityLevel')}
      label="Confidentiality Level"
      required
      placeholder="Select level"
      options={options.confidentialityLevels}
      testId="dataset-confidentiality-select"
    />
    <TextAreaField
      {...bind('definition')}
      label="Dataset Definition"
      required
      rows={4}
      className="col-span-full"
      testId="dataset-definition-input"
    />
    <TagField
      {...bind('aliases')}
      label="Dataset Aliases"
      hint="Other names people use for it. Press Enter after each one."
      className="col-span-full"
      testId="dataset-alias-input"
      tagTestId="alias-pill"
    />
    <TextAreaField
      {...bind('technicalMetadata')}
      label="Technical Metadata Information"
      hint="Optional. Where the data is stored, such as its system, database, schema and table."
      rows={4}
      className="col-span-full"
      testId="dataset-technical-metadata-input"
    />
  </div>
);

export const AddDataElementButton = (props) => (
  <Button variant="secondary" data-testid="add-data-element-button" {...props}>
    <Plus className="w-4 h-4" aria-hidden="true" />
    Add Data Element
  </Button>
);

/**
 * The dataset's data elements: a table, or with none yet a box with the Add button. `tableProps` go to the table. The
 * page puts its own Add button above the table, once there is one.
 */
export const DatasetElements = ({ elements, error, onAdd, addButtonRef, ...tableProps }) =>
  elements.length > 0 ? (
    <div id="elements" tabIndex={-1} className="outline-none" aria-describedby={error ? 'elements-message' : undefined}>
      <ElementsTable elements={elements} {...tableProps} />
      {error && (
        <p
          id="elements-message"
          className="flex items-center gap-1.5 mt-3 text-xs font-medium text-red-600"
          data-testid="elements-error"
        >
          <CircleAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  ) : (
    <div className={`px-6 py-12 text-center border border-dashed rounded-lg ${error ? 'border-red-600' : 'border-gray-300'}`}>
      <p className="text-sm font-medium text-[#1A1A1A]">No data elements yet</p>
      <p className="mt-1 mb-6 text-sm text-gray-600">Customer ID or Account Balance, for example.</p>
      <AddDataElementButton
        ref={addButtonRef}
        id="elements"
        onClick={onAdd}
        aria-describedby={error ? 'elements-message' : undefined}
      />
      {error && (
        <p
          id="elements-message"
          className="flex items-center justify-center gap-1.5 mt-4 text-xs font-medium text-red-600"
          data-testid="elements-error"
        >
          <CircleAlert className="w-3.5 h-3.5" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
