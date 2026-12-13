'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ExternalLink, Search, X } from 'lucide-react';
import Button from '@/components/Button';
import { SelectField, TagField, TextAreaField, TextField, YesNoField } from '@/components/FormFields';
import { Sheet, SheetClose, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { nameKey } from '../submissionFields';

export const emptyElement = {
  name: '',
  definition: '',
  example: '',
  aliases: [],
  dataType: '',
  isPII: null,
  length: '',
  dataDomain: '',
  businessLogic: '',
  formulation: '',
  dataRetention: '',
  confidentialityLevel: '',
  backupCriteria: '',
  restoreCriteria: '',
  logsCriteria: '',
  slaRules: '',
  dataOwner: '',
  dataProducer: '',
};

// In the order the fields appear, so the first error is the one nearest the top.
export const validateElement = (element, takenNames = []) => {
  const errors = {};
  const taken = takenNames.find((name) => nameKey(name) === nameKey(element.name));
  if (!element.name.trim()) errors.name = 'Enter a name.';
  // PRD AP-49: data element names are unique.
  else if (taken) errors.name = `A data element called ${taken} already exists. Pick it instead, or choose another name.`;
  if (!element.definition.trim()) errors.definition = 'Enter a definition.';
  if (!element.dataDomain) errors.dataDomain = 'Select a data domain.';
  if (!element.dataOwner) errors.dataOwner = 'Select a data owner.';
  if (!element.dataProducer) errors.dataProducer = 'Select a data producer.';
  if (!element.dataType) errors.dataType = 'Select a data type.';
  if (!element.length.trim()) errors.length = 'Enter a length.';
  if (!element.example.trim()) errors.example = 'Enter an example.';
  if (element.isPII === null) errors.isPII = 'Answer Yes or No.';
  if (!element.confidentialityLevel) errors.confidentialityLevel = 'Select a confidentiality level.';
  return errors;
};

const fieldId = (key) => `new-element-${key}`;

const FormSection = ({ title, children }) => (
  <section className="mt-6 pt-6 border-t border-gray-200 first-of-type:mt-0 first-of-type:pt-0 first-of-type:border-t-0">
    <h3 className="text-base font-semibold text-[#1A1A1A] mb-4">{title}</h3>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">{children}</div>
  </section>
);

/**
 * Every field of a data element, in sections, as Create New and the data element edit page show them. `bind(key)`
 * gives each field its id, value, error and onChange.
 */
export const ElementFields = ({ bind, divisions, options }) => {
  const divisionNames = divisions.map((division) => division.name);
  const ownerNames = divisions.filter((division) => division.canOwnData).map((division) => division.name);
  return (
    <>
      <p className="text-xs text-gray-500 mb-4">Fields marked * are required.</p>

      <FormSection title="Data Element Info">
        <TextField {...bind('name')} label="Name" required className="col-span-full" />
        <TextAreaField {...bind('definition')} label="Definition" required className="col-span-full" />
        <TagField
          {...bind('aliases')}
          label="Aliases"
          hint="Other names people use for it. Press Enter after each one."
          tagTestId="new-element-alias"
          className="col-span-full"
        />
      </FormSection>

      <FormSection title="Business Context">
        <SelectField
          {...bind('dataDomain')}
          label="Data Domain"
          required
          placeholder="Select domain"
          options={options.dataDomains}
          className="col-span-full"
        />
        <SelectField
          {...bind('dataOwner')}
          label="Data Owner"
          required
          placeholder="Select division"
          options={ownerNames}
        />
        <SelectField
          {...bind('dataProducer')}
          label="Data Producer"
          required
          placeholder="Select division"
          options={divisionNames}
        />
      </FormSection>

      <FormSection title="Data Format">
        <SelectField
          {...bind('dataType')}
          label="Data Type"
          required
          placeholder="Select type"
          options={options.dataTypes}
        />
        <TextField {...bind('length')} label="Length" required />
        <TextField {...bind('example')} label="Example" required className="col-span-full" />
      </FormSection>

      <FormSection title="Business Rules">
        <TextAreaField {...bind('businessLogic')} label="Business Logic" rows={2} className="col-span-full" />
        <TextAreaField {...bind('formulation')} label="Formulation" rows={2} className="col-span-full" />
      </FormSection>

      <FormSection title="Privacy and Retention">
        <YesNoField {...bind('isPII')} label="Is PII" required />
        <SelectField
          {...bind('confidentialityLevel')}
          label="Confidentiality Level"
          required
          placeholder="Select level"
          options={options.confidentialityLevels}
        />
        <TextField {...bind('dataRetention')} label="Data Retention" className="col-span-full" />
      </FormSection>

      <details className="group mt-6 pt-6 border-t border-gray-200">
        <summary
          className="flex items-center justify-between gap-4 rounded-lg cursor-pointer list-none [&::-webkit-details-marker]:hidden"
          data-testid="operational-metadata-toggle"
        >
          <span>
            <span className="block text-base font-semibold text-[#1A1A1A]">Operational Metadata</span>
            <span className="block text-xs text-gray-500 mt-1">
              Optional: backup, restore, logs and SLA rules
            </span>
          </span>
          <ChevronDown className="w-5 h-5 text-gray-500 group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="space-y-4 mt-4">
          <TextAreaField {...bind('backupCriteria')} label="Backup Criteria" rows={2} />
          <TextAreaField {...bind('restoreCriteria')} label="Restore Criteria" rows={2} />
          <TextAreaField {...bind('logsCriteria')} label="Logs Criteria" rows={2} />
          <TextAreaField {...bind('slaRules')} label="SLA Rules" rows={2} />
        </div>
      </details>
    </>
  );
};

/**
 * The side panel of the submission form: pick data elements from the repository, or create one. With `editing`, it
 * changes `newElement`, a new data element already in the form, instead.
 */
const AddDataElementSheet = ({
  editing = false,
  open,
  onOpenChange,
  returnFocusRef,
  existingElements,
  divisions,
  options,
  addedIds,
  takenNames = [],
  newElement,
  onNewElementChange,
  onAdd,
}) => {
  const [chosenMode, setMode] = useState(newElement.name ? 'new' : 'existing');
  const mode = editing ? 'new' : chosenMode;
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [errors, setErrors] = useState({});

  const text = query.trim().toLowerCase();
  const matches = existingElements.filter((element) =>
    [element.name, element.definition].some((field) => field.toLowerCase().includes(text))
  );
  const selectable = matches.filter((element) => !addedIds.includes(element.id)).map((element) => element.id);
  const allSelected = selectable.length > 0 && selectable.every((id) => selectedIds.includes(id));

  const toggle = (id) =>
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));

  const toggleAll = () =>
    setSelectedIds((ids) =>
      allSelected ? ids.filter((id) => !selectable.includes(id)) : [...new Set([...ids, ...selectable])]
    );

  const handleAddSelected = () => {
    onAdd(existingElements.filter((element) => selectedIds.includes(element.id)));
    setSelectedIds([]);
    setQuery('');
    onOpenChange(false);
  };

  const handleCreate = (event) => {
    event.preventDefault();
    const found = validateElement(newElement, takenNames);
    setErrors(found);
    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }
    onAdd([{ ...newElement, id: editing ? newElement.id : `custom-${Date.now()}`, isCustom: true }]);
    onNewElementChange(emptyElement);
    onOpenChange(false);
  };

  // What every field of the new element needs.
  const bind = (key) => ({
    id: fieldId(key),
    value: newElement[key],
    error: errors[key],
    onChange: (value) => {
      onNewElementChange({ ...newElement, [key]: value });
      setErrors((current) => ({ ...current, [key]: undefined }));
    },
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocusRef.current?.focus();
        }}
        className="flex flex-col gap-0 w-full sm:max-w-2xl p-0 [&>button:first-child]:hidden"
        data-testid="add-element-modal"
      >
        <div className="shrink-0 px-6 sm:px-8 pt-6 pb-4 border-b border-gray-200">
          <div className="flex items-center justify-between gap-4 mb-4">
            <SheetTitle className="text-2xl font-semibold text-[#1A1A1A]">
              {editing ? 'Edit Data Element' : 'Add Data Element'}
            </SheetTitle>
            <SheetClose asChild>
              <button
                type="button"
                className="p-2 -mr-2 rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
                aria-label="Close"
                data-testid="close-modal-button"
              >
                <X className="w-5 h-5" />
              </button>
            </SheetClose>
          </div>
          <div className={`pill-nav ${editing ? 'hidden' : ''}`}>
            <button
              type="button"
              onClick={() => setMode('existing')}
              className={mode === 'existing' ? 'active' : ''}
              aria-pressed={mode === 'existing'}
              data-testid="pick-existing-tab"
            >
              Pick Existing
            </button>
            <button
              type="button"
              onClick={() => setMode('new')}
              className={mode === 'new' ? 'active' : ''}
              aria-pressed={mode === 'new'}
              data-testid="create-new-tab"
            >
              Create New
            </button>
          </div>
        </div>

        {mode === 'existing' ? (
          <>
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6" data-testid="pick-existing-content">
              <div className="relative mb-4">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search data elements..."
                  aria-label="Search data elements"
                  className="w-full h-12 pl-12 pr-4 bg-white border border-gray-200 rounded-lg text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent"
                  data-testid="modal-search-input"
                />
              </div>

              {matches.length > 0 ? (
                <div className="border border-gray-200 rounded-lg divide-y divide-gray-100 overflow-hidden">
                  <label className="flex items-center gap-4 px-4 py-3 bg-gray-50 text-xs font-semibold text-gray-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      disabled={selectable.length === 0}
                      className="w-4 h-4 accent-[#A7D129]"
                      data-testid="checkbox-all"
                    />
                    Select all
                  </label>
                  {matches.map((element) => {
                    const added = addedIds.includes(element.id);
                    return (
                      <div
                        key={element.id}
                        className={`flex items-start gap-4 px-4 py-4 transition-colors ${
                          added ? 'bg-gray-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <label className={`flex items-start gap-4 min-w-0 flex-1 ${added ? '' : 'cursor-pointer'}`}>
                          <input
                            type="checkbox"
                            checked={added || selectedIds.includes(element.id)}
                            onChange={() => toggle(element.id)}
                            disabled={added}
                            className="w-4 h-4 mt-0.5 shrink-0 accent-[#A7D129]"
                            data-testid={`checkbox-${element.id}`}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-baseline gap-x-3">
                              <span className="text-sm font-medium text-[#1A1A1A]">{element.name}</span>
                              {added && <span className="text-xs text-gray-500">Already added</span>}
                            </span>
                            <span className="block mt-0.5 text-xs text-gray-500">{element.dataOwner}</span>
                            <span className="block mt-3 text-sm text-gray-600">{element.definition}</span>
                          </span>
                        </label>
                        <Link
                          href={`/repository/element/${element.id}`}
                          target="_blank"
                          className="flex items-center gap-2 h-11 px-3 shrink-0 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 transition-colors"
                          aria-label={`View ${element.name} in a new tab`}
                          data-testid={`view-existing-${element.id}`}
                        >
                          <span className="hidden sm:inline">View</span>
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-gray-500">
                  No data elements match &quot;{query}&quot;. Try another word, or create a new one.
                </p>
              )}
            </div>
            <div className="shrink-0 flex justify-end gap-3 px-6 sm:px-8 py-4 border-t border-gray-200">
              <Button
                onClick={handleAddSelected}
                disabled={selectedIds.length === 0}
                data-testid="add-selected-button"
              >
                Add Selected ({selectedIds.length})
              </Button>
            </div>
          </>
        ) : (
          <>
            <form
              id="new-element-form"
              onSubmit={handleCreate}
              noValidate
              className="flex-1 overflow-y-auto px-6 sm:px-8 py-6"
              data-testid="create-new-content"
            >
              <ElementFields bind={bind} divisions={divisions} options={options} />
            </form>
            <div className="shrink-0 flex justify-end gap-3 px-6 sm:px-8 py-4 border-t border-gray-200">
              <Button type="submit" form="new-element-form" data-testid="create-and-add-button">
                {editing ? 'Save Changes' : <>Create &amp; Add</>}
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default AddDataElementSheet;
