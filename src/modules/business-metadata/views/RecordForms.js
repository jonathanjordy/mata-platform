'use client';

import { useRef, useState } from 'react';
import { CircleAlert } from 'lucide-react';
import Button from '@/components/Button';
import AddDataElementSheet, { ElementFields } from './AddDataElementSheet';
import { AddDataElementButton, DatasetElements, DatasetFields, takenNamesFor } from './DatasetFormParts';

// The one-page dataset and data element forms of the Admin Panel, shared by Manual Entry and Edit Metadata (PRD 6.8):
// the same fields and checks as Add Metadata, with the page's own actions at the bottom.

/** Focuses the first field with a problem, if there is one. Returns whether there was. */
export const focusFirst = (errors, idOf = (key) => key) => {
  const [first] = Object.keys(errors);
  if (first) document.getElementById(idOf(first))?.focus();
  return Boolean(first);
};

/**
 * The card a form sits in, with its actions in one row at the bottom: `secondary` { label, onClick, disabled, testId }
 * on the left, and the submit button { label, testId } on the right. `message` is a problem with the whole form.
 */
const FormCard = ({ label, testId, secondary, submit, message, onSubmit, children }) => (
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
    {message && (
      <p
        className="flex items-start gap-2 px-6 sm:px-8 pb-4 text-sm font-medium text-destructive"
        role="alert"
        data-testid={`${testId}-message`}
      >
        <CircleAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
        {message}
      </p>
    )}
    <div className="flex items-center justify-between gap-3 px-6 sm:px-8 py-4 border-t border-gray-200">
      <Button variant="secondary" onClick={secondary.onClick} disabled={secondary.disabled} data-testid={secondary.testId}>
        {secondary.label}
      </Button>
      <Button type="submit" data-testid={submit.testId}>
        {submit.label}
      </Button>
    </div>
  </form>
);

export const DatasetForm = ({
  label = 'New dataset',
  form,
  onChange,
  errors,
  onErrors,
  existingElements,
  archivedNames = [],
  divisions,
  options,
  ...card
}) => {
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
      <FormCard label={label} testId="manual-dataset-form" {...card}>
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
            takenNamesFor={(id) => takenNamesFor(id, form, existingElements, archivedNames)}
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
        takenNames={takenNamesFor(editingElement?.id, form, existingElements, archivedNames)}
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

export const elementFieldId = (key) => `manual-element-${key}`;

export const ElementForm = ({ label = 'New data element', form, onChange, errors, onErrors, divisions, options, ...card }) => {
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
    <FormCard label={label} testId="manual-element-form" {...card}>
      <ElementFields bind={bind} divisions={divisions} options={options} />
    </FormCard>
  );
};
