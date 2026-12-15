'use client';

import { Fragment, useEffect, useRef, useState, useTransition } from 'react';
import { CircleAlert, Info, Plus } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import Button from '@/components/Button';
import { SelectField, TagField, TextAreaField, TextField } from '@/components/FormFields';
import { useNavigationGuard } from '@/components/NavigationGuard';
import { formatSavedAt, useDrafts } from '../drafts';
import { DATASET_FIELDS, ELEMENT_FIELDS, isChanged } from '../submissionFields';
import AddDataElementSheet, { emptyElement, validateElement } from './AddDataElementSheet';
import ApprovalReview from './ApprovalReview';
import ElementsTable from './ElementsTable';
import { DiscardChangesDialog, EditNotice, Stepper } from './FormParts';
import LoadDraftDialog from './LoadDraftDialog';
import RequestSubmittedDialog from './RequestSubmittedDialog';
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
  confidentialityLevel: '',
  elements: [],
  newElement: emptyElement, // Typed in the side panel but not added yet
};

/**
 * A draft as it can be used today (PRD 6.3): a choice that is no longer offered goes back to "Select …", so the form
 * asks for it again, and a data element picked from the repository that isn't there any more is marked unavailable,
 * for the submitter to remove. Picked data elements are refreshed, and nothing about approvers is kept: the review
 * step and sending look them up again.
 */
const recheckDraft = (draftForm, { existingElements, divisions, options }) => {
  const owners = divisions.filter((division) => division.canOwnData).map(({ name }) => name);
  const offered = {
    type: options.datasetTypes,
    ownerDivision: owners,
    confidentialityLevel: options.confidentialityLevels,
    dataDomain: options.dataDomains,
    dataOwner: owners,
    dataProducer: divisions.map(({ name }) => name),
    dataType: options.dataTypes,
  };
  // A list's options are names, or { value, label } as for confidentiality levels.
  const isOffered = (key, value) => offered[key].some((option) => (option?.value ?? option) === value);
  const keepOffered = (record, keys) =>
    Object.fromEntries(keys.map((key) => [key, isOffered(key, record[key]) ? record[key] : '']));
  const elementKeys = ['dataDomain', 'dataOwner', 'dataProducer', 'dataType', 'confidentialityLevel'];
  const recheckElement = (element) => ({ ...element, ...keepOffered(element, elementKeys) });

  const form = { ...emptyForm, ...draftForm };
  return {
    ...form,
    ...keepOffered(form, ['type', 'ownerDivision', 'confidentialityLevel']),
    newElement: recheckElement({ ...emptyElement, ...form.newElement }),
    elements: form.elements.map((element) => {
      if (element.isCustom) return recheckElement(element);
      const current = existingElements.find((existing) => existing.id === element.id);
      return current ?? { id: element.id, name: element.name, definition: element.definition ?? '', unavailable: true };
    }),
  };
};

/** The names a new data element can't take (PRD AP-49): every other data element in the repository and in the form. */
const takenNamesFor = (id, form, existingElements) =>
  [...existingElements, ...form.elements.filter((element) => element.isCustom)]
    .filter((element) => element.id !== id)
    .map(({ name }) => name);

/** The problems on one step, as { field: message }. The keys are also the ids of the fields. */
const validate = (step, form, existingElements = []) => {
  const errors = {};
  if (step === 1) {
    if (!form.title.trim()) errors.title = 'Enter a dataset title.';
    if (!form.type) errors.type = 'Select a dataset type.';
    if (!form.ownerDivision) errors.ownerDivision = 'Select a data owner.';
    if (!form.confidentialityLevel) errors.confidentialityLevel = 'Select a confidentiality level.';
    if (!form.definition.trim()) errors.definition = 'Enter a definition.';
  }
  if (step === 2) {
    const unavailable = form.elements.find((element) => element.unavailable);
    const unfinished = form.elements.find(
      (element) =>
        element.isCustom &&
        Object.keys(validateElement(element, takenNamesFor(element.id, form, existingElements))).length > 0
    );
    if (form.elements.length === 0) errors.elements = 'Add at least one data element to continue.';
    else if (unavailable) errors.elements = `${unavailable.name} is no longer available. Remove it to continue.`;
    else if (unfinished) errors.elements = `${unfinished.name} needs fixing. Edit it to see what is missing.`;
  }
  return errors;
};

/**
 * What an edit did, compared with the submission as it was (PRD AP-37): whether the dataset's own fields changed,
 * each data element as 'new', 'added', 'changed' or 'unchanged' by id, and the ones removed.
 */
const changesOf = (before, after) => {
  const was = new Map(before.elements.map((element) => [element.id, element]));
  return {
    dataset: isChanged(before, after, DATASET_FIELDS),
    elements: Object.fromEntries(
      after.elements.map((element) => {
        const old = was.get(element.id);
        if (!old) return [element.id, element.isCustom ? 'new' : 'added'];
        return [element.id, element.isCustom && isChanged(old, element, ELEMENT_FIELDS) ? 'changed' : 'unchanged'];
      })
    ),
    removed: before.elements.filter((element) => !after.elements.some(({ id }) => id === element.id)),
  };
};

/** Where the dataset is in its approval, above step 1 of an edit (PRD AP-35). */
const DatasetState = ({ state, changed }) => {
  const stopped = state.restarts;
  return (
    <p
      className="flex items-start gap-3 mb-6 p-4 border border-gray-200 rounded-lg text-sm leading-relaxed text-gray-700"
      data-testid="dataset-approval-state"
    >
      {stopped ? (
        <CircleAlert className="w-5 h-5 shrink-0 text-destructive" aria-hidden="true" />
      ) : (
        <Info className="w-5 h-5 shrink-0 text-gray-500" aria-hidden="true" />
      )}
      <span>
        <span className="font-medium text-[#1A1A1A]">
          Dataset: {state.label}
          {state.detail && ` · ${state.detail}`}
        </span>{' '}
        {state.reason && <>&ldquo;{state.reason}&rdquo; </>}
        {stopped
          ? 'Resubmitting asks for its approval again from the data steward.'
          : changed
            ? 'You changed it, so its approval starts again from the data steward.'
            : state.hasApprovals
              ? 'Changing these fields restarts its approval. Changing only its data elements doesn\u2019t.'
              : 'Changing these fields restarts its approval.'}
      </span>
    </p>
  );
};

/**
 * The Add Metadata form. `drafts` are the person's saved drafts and `draftActions` the server actions that change
 * them ({ save, remove, restore }). With `editing` and `initialForm` it edits a submission that is in approval instead
 * (PRD AP-34 to AP-40): `editing` is { ticketId, ticketIds, revision, states } from the Approvals module, where `states`
 * says where the dataset and each new data element are in their approval. With `recordEdit` { id, name } and
 * `initialForm` it edits a dataset already in the repository, and sends the change for approval (PRD 6.2). Neither
 * kind of edit has drafts.
 */
const MetadataSubmission = ({
  existingElements,
  divisions,
  options,
  onSubmit,
  drafts: savedDrafts,
  draftActions = null,
  editing = null,
  recordEdit = null,
  initialForm = null,
}) => {
  const isEdit = Boolean(editing || recordEdit);
  const startForm = initialForm ? { ...emptyForm, ...initialForm } : emptyForm;
  const [step, setStep] = useState(1);
  const [reached, setReached] = useState(isEdit ? steps.length : 1); // The furthest step opened so far
  const [form, setForm] = useState(startForm);
  const [errors, setErrors] = useState({});
  const [sheetOpen, setSheetOpen] = useState(false);
  const [submitting, startSubmitting] = useTransition();
  const [submitted, setSubmitted] = useState(false); // While the confirmation is open
  const [request, setRequest] = useState(null); // The latest submission: { ids, title }, plus `revision` when resubmitted
  const [editingElement, setEditingElement] = useState(null); // A copy of the new data element being changed
  const addButtonRef = useRef(null);
  const changes = isEdit ? changesOf(startForm, form) : null;
  const ticketHref = editing ? `/approval-management/${editing.ticketId}` : null;
  const recordHref = recordEdit ? `/repository/dataset/${recordEdit.id}` : null;
  const backHref = ticketHref ?? recordHref ?? '/repository';

  const drafts = useDrafts(savedDrafts, draftActions);
  const [draft, setDraft] = useState(null); // The draft this form was loaded from, if any
  const [savedForm, setSavedForm] = useState(startForm); // What the form held before any unsaved change
  const [afterSavePrompt, setAfterSavePrompt] = useState(null); // While asking to save: { proceed }, what comes next
  const unsaved = !submitted && JSON.stringify(form) !== JSON.stringify(savedForm);
  const leave = useNavigationGuard(unsaved, (proceed) => setAfterSavePrompt({ proceed }));

  // On a new step, start at the top and move keyboard and screen reader users to its heading.
  const headingRef = useRef(null);
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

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

  const isComplete = (number) => Object.keys(validate(number, form, existingElements)).length === 0;

  /** Opens the first step before `number` that still has a problem. Returns whether there was one. */
  const openUnfinished = (number) => {
    const unfinished = steps.map((_, index) => index + 1).find((item) => item < number && !isComplete(item));
    if (!unfinished) return false;

    const found = validate(unfinished, form, existingElements);
    goTo(unfinished);
    setErrors(found);
    if (unfinished === step) document.getElementById(Object.keys(found)[0])?.focus();
    return true;
  };

  // Going back is always allowed. Going forward stops at the first step that still has a problem.
  const handleStepClick = (number) => {
    if (number < step || !openUnfinished(number)) goTo(number);
  };

  const sendForApproval = async () => {
    setErrors({});
    try {
      // Each way of sending returns { ids } or { error }, and a resubmission its `revision` too.
      const { ids, revision, error } = await onSubmit(form);
      if (error) {
        setErrors({ submit: error });
        return;
      }
      setRequest(isEdit ? { ids, title: form.title, revision, edit: Boolean(recordEdit) } : { ids, title: form.title });
      setSubmitted(true);
      if (draft) drafts.remove(draft.id).catch(() => {}); // Sent, so the draft is done with; a leftover is harmless
    } catch {
      setErrors({ submit: 'Your request could not be submitted. Check your connection and try again.' });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (step < steps.length) {
      handleStepClick(step + 1);
    } else if (!openUnfinished(step)) {
      startSubmitting(sendForApproval);
    }
  };

  const openDraft = (chosen) => {
    const loaded = recheckDraft(chosen.form, { existingElements, divisions, options });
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

  // Throws if the server refuses, so the pop-up can say so and stay open.
  const handleSaveDraft = async () => {
    // A draft keeps no approvers: they are looked up again when it is opened and sent.
    const elements = form.elements.map(({ dataSteward, ...element }) => element); // eslint-disable-line no-unused-vars
    await drafts.save({ id: draft?.id, step, reached, form: { ...form, elements } });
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
        <Breadcrumbs
          items={
            editing
              ? [
                  { label: 'Approval Management', href: '/approval-management' },
                  { label: editing.ticketId, href: ticketHref },
                  { label: 'Edit' },
                ]
              : recordEdit
                ? [
                    { label: 'Metadata Repository', href: '/repository' },
                    { label: recordEdit.name, href: recordHref },
                    { label: 'Edit' },
                  ]
                : [{ label: 'Metadata Repository', href: '/repository' }, { label: 'Add Metadata' }]
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="min-w-0">
            <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A]">
              {editing ? 'Edit Submission' : recordEdit ? 'Edit Dataset' : 'Metadata Submission Form'}
            </h1>
            {recordEdit ? (
              <p className="mt-1 text-sm text-gray-600" data-testid="editing-record">
                Editing <span className="font-semibold text-[#1A1A1A]">{recordEdit.name}</span> from the Metadata
                Repository.
              </p>
            ) : editing ? (
              <p className="mt-1 text-sm text-gray-600" data-testid="editing-tickets">
                Editing <span className="font-semibold text-[#1A1A1A]">{editing.ticketIds.join(' and ')}</span>.
                Resubmitting makes {editing.ticketIds.length > 1 ? 'them' : 'it'} revision {editing.revision}.
              </p>
            ) : (
              <p className="mt-1 empty:mt-0 text-sm text-gray-600" role="status" data-testid="open-draft-status">
                {draft && `Editing your draft from ${formatSavedAt(draft)}`}
              </p>
            )}
          </div>
          {!isEdit && (
            <LoadDraftDialog
              drafts={drafts.drafts}
              openDraftId={draft?.id}
              onLoad={handleLoadDraft}
              onDelete={drafts.remove}
              onRestore={drafts.restore}
            />
          )}
        </div>

        <Fragment key={draft?.id}>
          <Stepper steps={steps} current={step} reached={reached} isComplete={isComplete} onSelect={handleStepClick} />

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

              {step === 1 && editing && (
                <DatasetState state={editing.states.dataset} changed={changes.dataset} />
              )}
              {step === 1 && recordEdit && <EditNotice name={recordEdit.name} kind="dataset" />}

              {step === 1 && (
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
                </div>
              )}

              {step === 2 &&
                (form.elements.length > 0 ? (
                  <div id="elements" tabIndex={-1} className="outline-none" aria-describedby={errors.elements ? 'elements-message' : undefined}>
                    <ElementsTable
                      elements={form.elements}
                      onRemove={(id) => {
                        update('elements', form.elements.filter((element) => element.id !== id));
                        setErrors((current) => ({ ...current, elements: undefined }));
                      }}
                      onEdit={(element) => {
                        setEditingElement(element);
                        setSheetOpen(true);
                      }}
                      states={editing?.states}
                      changes={changes?.elements}
                      takenNamesFor={(id) => takenNamesFor(id, form, existingElements)}
                    />
                    {errors.elements && (
                      <p
                        id="elements-message"
                        className="flex items-center gap-1.5 mt-3 text-xs font-medium text-red-600"
                        data-testid="elements-error"
                      >
                        <CircleAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {errors.elements}
                      </p>
                    )}
                  </div>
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
                <ApprovalReview
                  form={form}
                  divisions={divisions}
                  editButton={editButton}
                  changes={changes}
                  states={editing?.states}
                  recordEdit={Boolean(recordEdit)}
                />
              )}
            </div>

            {errors.submit && (
              <p
                className="flex items-center gap-1.5 px-6 sm:px-8 pb-6 text-xs font-medium text-red-600"
                role="alert"
                data-testid="submit-error"
              >
                <CircleAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {errors.submit}
              </p>
            )}

            <div className="flex items-center justify-between gap-3 px-6 sm:px-8 py-4 border-t border-gray-200">
              {step === 1 ? (
                <Button variant="secondary" onClick={() => leave(backHref)} data-testid="cancel-button">
                  Cancel
                </Button>
              ) : (
                <Button variant="secondary" onClick={() => goTo(step - 1)} data-testid="previous-button">
                  Previous
                </Button>
              )}
              <Button type="submit" disabled={submitting} data-testid="save-continue-button">
                {step < steps.length
                  ? 'Continue'
                  : recordEdit
                    ? submitting
                      ? 'Sending…'
                      : 'Send for Approval'
                    : editing
                    ? submitting
                      ? 'Resubmitting…'
                      : 'Resubmit'
                    : submitting
                      ? 'Submitting…'
                      : 'Submit'}
              </Button>
            </div>
          </form>

          <AddDataElementSheet
            // A fresh panel for each data element changed, so the panel's own state starts over.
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
              editingElement
                ? update(
                    'elements',
                    form.elements.map((element) => (element.id === added[0].id ? { ...element, ...added[0] } : element))
                  )
                : update('elements', [...form.elements, ...added])
            }
          />
        </Fragment>

        <RequestSubmittedDialog
          open={submitted}
          request={request}
          onClose={isEdit ? () => leave(backHref) : handleAddAnother}
          onViewRequests={() =>
            leave(ticketHref ?? (recordEdit && request ? `/approval-management/${request.ids[0]}` : '/approval-management'))
          }
          onCloseAutoFocus={() => headingRef.current?.focus({ preventScroll: true })}
        />

        <DiscardChangesDialog
          open={isEdit && afterSavePrompt !== null}
          description={
            recordEdit
              ? `Nothing you changed here is kept, and ${recordEdit.name} stays as it is.`
              : 'Nothing you changed here is kept, and the tickets stay as they are.'
          }
          onDiscard={finishSavePrompt}
          onKeepEditing={() => setAfterSavePrompt(null)}
        />
        <SaveDraftDialog
          open={!isEdit && afterSavePrompt !== null}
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
