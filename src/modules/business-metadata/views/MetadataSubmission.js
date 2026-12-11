'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { Check, CircleAlert, CircleCheck, Plus, Trash2 } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import Button from '@/components/Button';
import Field from '@/components/Field';
import FieldGroup from '@/components/FieldGroup';
import { SelectField, TagField, TextAreaField, TextField } from '@/components/FormFields';
import { useNavigationGuard } from '@/components/NavigationGuard';
import { deleteDraft, formatSavedAt, saveDraft } from '../drafts';
import AddDataElementSheet, { emptyElement } from './AddDataElementSheet';
import DataElementDialog from './DataElementDialog';
import LoadDraftDialog from './LoadDraftDialog';
import NewElementTag from './NewElementTag';
import SaveDraftDialog from './SaveDraftDialog';

const steps = [
  {
    label: 'Dataset Information',
    description: 'Describe the dataset so others can find and understand it.',
  },
  {
    label: 'Data Element Information',
    description: 'Add the data elements this dataset contains. Pick existing ones or create new ones.',
  },
  {
    label: 'Approval Information',
    description: 'Check who approves this submission, and everything you entered.',
  },
];

const emptyForm = {
  title: '',
  definition: '',
  aliases: [],
  type: '',
  ownerDivision: '',
  elements: [],
  newElement: emptyElement, // Typed in the side panel but not added yet
};

/** The problems on one step, as { field: message }. The keys are also the ids of the fields. */
const validate = (step, form) => {
  const errors = {};
  if (step === 1) {
    if (!form.title.trim()) errors.title = 'Enter a dataset title.';
    if (!form.type) errors.type = 'Select a dataset type.';
    if (!form.ownerDivision) errors.ownerDivision = 'Select a data owner.';
    if (!form.definition.trim()) errors.definition = 'Enter a definition.';
  }
  if (step === 2 && form.elements.length === 0) {
    errors.elements = 'Add at least one data element to continue.';
  }
  return errors;
};

/** Every step reached so far stays open, so people can go back and return without losing their place. */
const Stepper = ({ current, reached, isComplete, onSelect }) => (
  <nav aria-label="Submission steps" className="mb-6" data-testid="submission-steps">
    <ol className="flex items-center gap-3 md:gap-4">
      {steps.map(({ label }, index) => {
        const number = index + 1;
        const active = number === current;
        const open = number <= reached;
        const done = open && !active && isComplete(number);
        return (
          <li key={label} className={`flex items-center gap-3 md:gap-4 ${index > 0 ? 'flex-1' : ''}`}>
            {index > 0 && (
              <span
                className={`flex-1 h-0.5 rounded-full ${open ? 'bg-[#A7D129]' : 'bg-gray-200'}`}
                aria-hidden="true"
              />
            )}
            <button
              type="button"
              onClick={() => onSelect(number)}
              disabled={!open || active}
              aria-current={active ? 'step' : undefined}
              aria-label={`Step ${number}: ${label}${done ? ' (done)' : ''}`}
              className="flex items-center gap-3 rounded-lg enabled:hover:underline decoration-[#A7D129] decoration-2 underline-offset-4"
              data-testid={`step-${number}`}
            >
              <span
                className={`flex items-center justify-center w-8 h-8 shrink-0 rounded-full border text-sm font-semibold ${
                  done || active
                    ? 'bg-[#A7D129] border-[#A7D129] text-[#1A1A1A]'
                    : `bg-white ${open ? 'border-[#A7D129] text-[#1A1A1A]' : 'border-gray-300 text-gray-500'}`
                }`}
              >
                {done ? <Check className="w-4 h-4" aria-hidden="true" /> : number}
              </span>
              <span
                className={`hidden md:inline text-sm whitespace-nowrap ${
                  active ? 'font-semibold text-[#1A1A1A]' : 'text-gray-500'
                }`}
              >
                {label}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  </nav>
);

const ElementsTable = ({ elements, onRemove }) => (
  <div className="border border-gray-200 rounded-lg overflow-hidden">
    <table className="w-full">
      <thead className="bg-gray-50 border-b border-gray-200">
        <tr className="text-left text-xs font-semibold text-gray-500 whitespace-nowrap">
          <th className="px-4 sm:px-6 py-4">Name</th>
          <th className="hidden md:table-cell px-6 py-4">Data Type</th>
          <th className="hidden md:table-cell px-6 py-4">Data Owner</th>
          <th className="hidden sm:table-cell px-6 py-4">Confidentiality</th>
          <th className="px-2 py-4">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {elements.map((element) => (
          <tr key={element.id} data-testid={`added-element-${element.id}`}>
            <td className="px-4 sm:px-6 py-4">
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#1A1A1A]">
                <span className="min-w-0 [overflow-wrap:anywhere]">{element.name}</span>
                {element.isCustom && <NewElementTag testId={`new-tag-${element.id}`} />}
                <span className={`sm:hidden badge badge-c${element.confidentialityLevel.slice(-1)}`}>
                  {element.confidentialityLevel}
                </span>
              </div>
              <div className="mt-1 text-sm text-gray-600 line-clamp-2">{element.definition}</div>
            </td>
            <td className="hidden md:table-cell px-6 py-4 text-sm text-gray-600">{element.dataType}</td>
            <td className="hidden md:table-cell px-6 py-4 text-sm text-gray-600">{element.dataOwner || 'Not set'}</td>
            <td className="hidden sm:table-cell px-6 py-4">
              <span className={`badge badge-c${element.confidentialityLevel.slice(-1)}`}>
                {element.confidentialityLevel}
              </span>
            </td>
            <td className="px-2 py-4 text-right whitespace-nowrap">
              <DataElementDialog element={element} />
              <button
                type="button"
                onClick={() => onRemove(element.id)}
                className="p-3 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                aria-label={`Remove ${element.name}`}
                data-testid={`remove-element-${element.id}`}
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** Who approves for one division. Children are more Fields. */
const DivisionApproval = ({ name, divisions, children }) => {
  const division = divisions.find((item) => item.name === name);
  return (
    <>
      <h3 className="text-sm font-semibold text-[#1A1A1A] break-words">{name}</h3>
      <dl className="mt-3 space-y-3">
        <Field label="Data Owner Approver">{division?.dataOwner ?? 'Not set'}</Field>
        <Field label="Data Steward">{division?.dataSteward ?? 'Not set'}</Field>
        {children}
      </dl>
    </>
  );
};

/** Who approves the new data elements: one block for each division that owns some of them. */
const ElementApprovals = ({ elements, divisions }) => {
  const newElements = elements.filter((element) => element.isCustom); // Existing ones are already approved
  const names = (items) => items.map((element) => element.name).join(', ');
  const owners = [...new Set(newElements.map((element) => element.dataOwner).filter(Boolean))].sort();
  const unowned = newElements.filter((element) => !element.dataOwner);

  return (
    <section className="mt-6 pt-6 border-t border-gray-200" data-testid="element-approvals">
      <h2 className="text-base font-semibold text-[#1A1A1A]">Data Element Approval</h2>
      <p className="mt-1 text-sm text-gray-600" data-testid="element-approvals-summary">
        {newElements.length > 0
          ? 'Each division approves the new data elements it owns.'
          : 'No newly created data elements used. Existing ones don\'t need approval.'}
      </p>

      {owners.length > 0 && (
        <ul className="mt-4 divide-y divide-gray-100">
          {owners.map((name, index) => (
            <li key={name} className="py-4 first:pt-0 last:pb-0" data-testid={`element-approval-${index}`}>
              <DivisionApproval name={name} divisions={divisions}>
                <Field label="New Data Elements">
                  {names(newElements.filter((element) => element.dataOwner === name))}
                </Field>
              </DivisionApproval>
            </li>
          ))}
        </ul>
      )}

      {unowned.length > 0 && (
        <p className="mt-4 text-sm text-gray-600 break-words" data-testid="unowned-elements">
          No data owner yet: {names(unowned)}
        </p>
      )}
    </section>
  );
};

const MetadataSubmission = ({ existingElements, divisions }) => {
  const [step, setStep] = useState(1);
  const [reached, setReached] = useState(1); // The furthest step opened so far
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [sheetOpen, setSheetOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const addButtonRef = useRef(null);

  const [draft, setDraft] = useState(null); // The draft this form was loaded from, if any
  const [savedForm, setSavedForm] = useState(emptyForm); // What the form held before any unsaved change
  const [afterSavePrompt, setAfterSavePrompt] = useState(null); // While asking to save: { proceed }, what comes next
  const unsaved = !submitted && JSON.stringify(form) !== JSON.stringify(savedForm);
  const leave = useNavigationGuard(unsaved, (proceed) => setAfterSavePrompt({ proceed }));

  // On a new step, start at the top and move keyboard and screen reader users to its heading.
  const headingRef = useRef(null);
  const shownStep = useRef(step);
  const shown = submitted ? 'submitted' : step;
  useEffect(() => {
    if (shownStep.current === shown) return;
    shownStep.current = shown;
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [shown]);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  // What every field of the form needs.
  const bind = (key) => ({
    id: key,
    value: form[key],
    error: errors[key],
    onChange: (value) => update(key, value),
  });

  const goTo = (number) => {
    setErrors({});
    setStep(number);
    setReached((furthest) => Math.max(furthest, number));
  };

  const isComplete = (number) => Object.keys(validate(number, form)).length === 0;

  /** Opens the first step before `number` that still has a problem. Returns whether there was one. */
  const openUnfinished = (number) => {
    const unfinished = steps.map((_, index) => index + 1).find((item) => item < number && !isComplete(item));
    if (!unfinished) return false;

    const found = validate(unfinished, form);
    goTo(unfinished);
    setErrors(found);
    if (unfinished === step) document.getElementById(Object.keys(found)[0])?.focus();
    return true;
  };

  // Going back is always allowed. Going forward stops at the first step that still has a problem.
  const handleStepClick = (number) => {
    if (number < step || !openUnfinished(number)) goTo(number);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (step < steps.length) {
      handleStepClick(step + 1);
    } else if (!openUnfinished(step)) {
      setSubmitted(true);
      if (draft) deleteDraft(draft.id);
    }
  };

  const openDraft = (chosen) => {
    // Data elements picked from the repository may have changed since the draft was saved.
    const elements = chosen.form.elements.map(
      (element) => existingElements.find((existing) => existing.id === element.id) ?? element
    );
    const loaded = { ...emptyForm, ...chosen.form, elements };
    setForm(loaded);
    setSavedForm(loaded);
    setDraft(chosen);
    setErrors({});
    setStep(chosen.step);
    setReached(chosen.reached);
  };

  const handleLoadDraft = (chosen) => {
    const proceed = () => openDraft(chosen);
    if (unsaved) setAfterSavePrompt({ proceed });
    else proceed();
  };

  const handleSaveDraft = () => {
    saveDraft({ id: draft?.id, step, reached, form });
    finishSavePrompt();
  };

  const finishSavePrompt = () => {
    setAfterSavePrompt(null);
    afterSavePrompt.proceed();
  };

  const handleAddAnother = () => {
    setForm(emptyForm);
    setSavedForm(emptyForm);
    setDraft(null);
    setSubmitted(false);
    goTo(1);
    setReached(1);
  };

  const editButton = (number) => (
    <button
      type="button"
      onClick={() => goTo(number)}
      className="rounded text-sm font-medium text-[#1A1A1A] underline decoration-[#A7D129] decoration-2 underline-offset-4 hover:decoration-[#96BD24]"
      aria-label={`Edit ${steps[number - 1].label}`}
      data-testid={`edit-step-${number}`}
    >
      Edit
    </button>
  );

  const headingClass = 'text-2xl font-semibold text-[#1A1A1A] focus:outline-none focus-visible:shadow-none';

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="metadata-submission-page">
      <div className="max-w-5xl mx-auto px-6 py-8">
        <Breadcrumbs items={[{ label: 'Metadata Repository', href: '/repository' }, { label: 'Add Metadata' }]} />

        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="min-w-0">
            <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A]">Metadata Submission Form</h1>
            <p className="mt-1 empty:mt-0 text-sm text-gray-600" role="status" data-testid="open-draft-status">
              {draft && !submitted && `Editing your draft from ${formatSavedAt(draft)}`}
            </p>
          </div>
          {!submitted && <LoadDraftDialog openDraftId={draft?.id} onLoad={handleLoadDraft} />}
        </div>

        {submitted ? (
          <div
            className="bg-white rounded-lg border border-gray-200 p-6 sm:p-8"
            role="status"
            data-testid="submission-success"
          >
            <CircleCheck className="w-8 h-8 text-[#5A7416] mb-4" aria-hidden="true" />
            <h2 ref={headingRef} tabIndex={-1} className={headingClass}>
              Metadata submitted
            </h2>
            <p className="mt-2 text-base text-gray-600">
              {form.title} is now waiting for approval.
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              <Button onClick={() => leave('/repository')} data-testid="go-to-repository-button">
                Go to Metadata Repository
              </Button>
              <Button variant="secondary" onClick={handleAddAnother} data-testid="add-another-button">
                Add Another
              </Button>
            </div>
          </div>
        ) : (
          <Fragment key={draft?.id}>
            <Stepper current={step} reached={reached} isComplete={isComplete} onSelect={handleStepClick} />

            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-white rounded-lg border border-gray-200"
              data-testid={`stage-${step}`}
            >
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                  <div className="min-w-0">
                    <h2 ref={headingRef} tabIndex={-1} className={headingClass}>
                      {steps[step - 1].label}
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">{steps[step - 1].description}</p>
                  </div>
                  {step === 2 && form.elements.length > 0 && (
                    <Button
                      ref={addButtonRef}
                      variant="secondary"
                      onClick={() => setSheetOpen(true)}
                      data-testid="add-data-element-button"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      Add Data Element
                    </Button>
                  )}
                </div>

                {step === 1 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <TextField
                      {...bind('title')}
                      label="Dataset Title"
                      required
                      placeholder="Daily_Transaction_Log"
                      className="col-span-full"
                      testId="dataset-title-input"
                    />
                    <SelectField
                      {...bind('type')}
                      label="Dataset Type"
                      required
                      placeholder="Select type"
                      options={['Dashboard', 'Table', 'View', 'Report']}
                      testId="dataset-type-select"
                    />
                    <SelectField
                      {...bind('ownerDivision')}
                      label="Data Owner"
                      required
                      placeholder="Select division"
                      options={divisions.map((division) => division.name)}
                      className="sm:col-span-2"
                      testId="owner-division-select"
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
                  </div>
                )}

                {step === 2 &&
                  (form.elements.length > 0 ? (
                    <ElementsTable
                      elements={form.elements}
                      onRemove={(id) => update('elements', form.elements.filter((element) => element.id !== id))}
                    />
                  ) : (
                    <div
                      className={`px-6 py-12 text-center border border-dashed rounded-lg ${
                        errors.elements ? 'border-red-600' : 'border-gray-300'
                      }`}
                    >
                      <p className="text-sm font-medium text-[#1A1A1A]">No data elements yet</p>
                      <p className="mt-1 mb-6 text-sm text-gray-600">
                        Customer ID or Account Balance, for example.
                      </p>
                      <Button
                        ref={addButtonRef}
                        id="elements"
                        variant="secondary"
                        onClick={() => setSheetOpen(true)}
                        aria-describedby={errors.elements ? 'elements-message' : undefined}
                        data-testid="add-data-element-button"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        Add Data Element
                      </Button>
                      {errors.elements && (
                        <p
                          id="elements-message"
                          className="flex items-center justify-center gap-1.5 mt-4 text-xs font-medium text-red-600"
                        >
                          <CircleAlert className="w-3.5 h-3.5" aria-hidden="true" />
                          {errors.elements}
                        </p>
                      )}
                    </div>
                  ))}

                {step === 3 && (
                  <>
                    <section data-testid="dataset-approval">
                      <h2 className="mb-4 text-base font-semibold text-[#1A1A1A]">Dataset Approval</h2>
                      <DivisionApproval name={form.ownerDivision} divisions={divisions} />
                    </section>

                    <ElementApprovals elements={form.elements} divisions={divisions} />

                    <FieldGroup title="Dataset Information" action={editButton(1)} testId="review-dataset">
                      <Field label="Dataset Title" className="sm:col-span-2">
                        {form.title}
                      </Field>
                      <Field label="Dataset Type">{form.type}</Field>
                      <Field label="Data Owner">{form.ownerDivision}</Field>
                      <Field label="Dataset Aliases" className="col-span-full">
                        {form.aliases.join(', ') || 'None'}
                      </Field>
                      <Field label="Dataset Definition" className="col-span-full">
                        {form.definition}
                      </Field>
                    </FieldGroup>

                    <FieldGroup
                      title={`Data Elements (${form.elements.length})`}
                      action={editButton(2)}
                      testId="review-elements"
                    >
                      {form.elements.map((element) => (
                        <div key={element.id} className="col-span-full min-w-0">
                          <dt className="flex flex-wrap items-center gap-2 text-sm text-gray-900">
                            <span className="min-w-0 [overflow-wrap:anywhere]">{element.name}</span>
                            {element.isCustom && <NewElementTag />}
                          </dt>
                          <dd className="mt-1 text-xs text-gray-500">{element.dataType}</dd>
                        </div>
                      ))}
                    </FieldGroup>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 px-6 sm:px-8 py-4 border-t border-gray-200">
                {step === 1 ? (
                  <Button variant="secondary" onClick={() => leave('/repository')} data-testid="cancel-button">
                    Cancel
                  </Button>
                ) : (
                  <Button variant="secondary" onClick={() => goTo(step - 1)} data-testid="previous-button">
                    Previous
                  </Button>
                )}
                <Button type="submit" data-testid="save-continue-button">
                  {step === steps.length ? 'Submit' : 'Continue'}
                </Button>
              </div>
            </form>

            <AddDataElementSheet
              open={sheetOpen}
              onOpenChange={setSheetOpen}
              returnFocusRef={addButtonRef}
              existingElements={existingElements}
              divisions={divisions}
              addedIds={form.elements.map((element) => element.id)}
              newElement={form.newElement}
              onNewElementChange={(newElement) => update('newElement', newElement)}
              onAdd={(added) => update('elements', [...form.elements, ...added])}
            />
          </Fragment>
        )}

        <SaveDraftDialog
          open={afterSavePrompt !== null}
          updatesDraft={draft !== null}
          onSave={handleSaveDraft}
          onDiscard={finishSavePrompt}
          onKeepEditing={() => setAfterSavePrompt(null)}
        />
      </div>
    </div>
  );
};

export default MetadataSubmission;
