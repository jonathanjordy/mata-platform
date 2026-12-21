'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { Building2, CircleAlert, Info } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import Button from '@/components/Button';
import { useNavigationGuard } from '@/components/NavigationGuard';
import { ELEMENT_FIELDS, fieldChanges } from '../submissionFields';
import { ElementFields } from './AddDataElementSheet';
import { ApprovalList, ApprovalRow } from './ApprovalReview';
import { DiscardChangesDialog, EditNotice, Stepper } from './FormParts';
import RequestSubmittedDialog from './RequestSubmittedDialog';

const steps = [
  { label: 'Data Element Information', description: 'Change what needs changing. The rest stays as it is.' },
  { label: 'Approval Information', description: 'Check who approves the change, and what you changed.' },
];

const fieldId = (key) => `edit-element-${key}`;

const Section = ({ title, description, testId, children }) => (
  <section className="border-t border-gray-200 mt-6 pt-6 first:border-t-0 first:mt-0 first:pt-0" data-testid={testId}>
    <h3 className="text-base font-semibold text-[#1A1A1A]">{title}</h3>
    {description && <p className="mt-1 text-sm text-gray-600">{description}</p>}
    <div className="mt-4">{children}</div>
  </section>
);

/** Each changed field, before and after. */
const ChangeList = ({ changes }) => (
  <ul className="border border-gray-200 rounded-lg divide-y divide-gray-200 overflow-hidden" data-testid="change-list">
    {changes.map(({ field, label, before, after }) => (
      <li
        key={field}
        className="grid grid-cols-1 md:grid-cols-[12rem_minmax(0,1fr)_minmax(0,1fr)] gap-x-6 gap-y-2 p-4 sm:px-6"
        data-testid={`change-${field}`}
      >
        <p className="text-sm font-medium text-[#1A1A1A]">{label}</p>
        <div className="min-w-0">
          <p className="text-xs font-medium text-gray-500">Now</p>
          <p className="mt-0.5 text-sm text-gray-600 whitespace-pre-line [overflow-wrap:anywhere]">{before || 'Empty'}</p>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-gray-500">After approval</p>
          <p className="mt-0.5 text-sm font-medium text-[#1A1A1A] whitespace-pre-line [overflow-wrap:anywhere]">{after || 'Empty'}</p>
        </div>
      </li>
    ))}
  </ul>
);

/** Where the ticket is in its approval, above the form while an Edit ticket is edited again (PRD AP-35). */
const TicketState = ({ state }) => (
  <p
    className="flex items-start gap-3 mb-6 p-4 border border-gray-200 rounded-lg text-sm leading-relaxed text-gray-700"
    data-testid="element-approval-state"
  >
    {state.restarts ? (
      <CircleAlert className="w-5 h-5 shrink-0 text-destructive" aria-hidden="true" />
    ) : (
      <Info className="w-5 h-5 shrink-0 text-gray-500" aria-hidden="true" />
    )}
    <span>
      <span className="font-medium text-[#1A1A1A]">
        {state.label}
        {state.detail && ` · ${state.detail}`}
      </span>{' '}
      {state.reason && <>&ldquo;{state.reason}&rdquo; </>}
      Resubmitting asks for its approval again from the data steward.
    </span>
  </p>
);

/**
 * Edits a data element already in the repository, and sends the change for approval (PRD 6.2). `element` is the
 * repository data element { id, name }, `initialForm` the form to start from and `originalForm` the repository
 * version the changes are listed against. With `editing` { ticketId, ticketIds, revision, states } it edits the Edit
 * ticket again instead, after a rejection or retraction (AP-34). `onSubmit(form)` returns { ids, revision } or { error }.
 */
const DataElementEdit = ({
  element,
  initialForm,
  originalForm = initialForm,
  usedInDatasets,
  takenNames = [],
  divisions,
  options,
  onSubmit,
  editing = null,
}) => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, startSubmitting] = useTransition();
  const [request, setRequest] = useState(null); // What was sent: { ids, title, edit }, plus `revision` when resubmitted
  const [leaving, setLeaving] = useState(null); // While asking to discard: { proceed }

  const recordHref = `/repository/element/${element.id}`;
  const ticketHref = editing ? `/approval-management/${editing.ticketId}` : null;
  const backHref = ticketHref ?? recordHref;
  const changes = fieldChanges(originalForm, form, ELEMENT_FIELDS);
  const unsaved = request === null && JSON.stringify(form) !== JSON.stringify(initialForm);
  const leave = useNavigationGuard(unsaved, (proceed) => setLeaving({ proceed }));
  const state = editing ? Object.values(editing.states)[0] : null;
  const owner = divisions.find((division) => division.name === form.dataOwner);

  // On a new step, start at the top and move keyboard and screen reader users to its heading.
  const headingRef = useRef(null);
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const bind = (key) => ({
    id: fieldId(key),
    value: form[key],
    error: errors[key],
    onChange: (value) => {
      setForm((current) => ({ ...current, [key]: value }));
      setErrors((current) => ({ ...current, [key]: undefined }));
    },
  });

  const isComplete = (number) => number !== 1 || Object.keys(validateElement(form, takenNames)).length === 0;

  /** Opens step 1 if it still has a problem, with the first one focused. Returns whether there was one. */
  const openUnfinished = () => {
    const found = validateElement(form, takenNames);
    const [first] = Object.keys(found);
    if (!first) return false;
    setStep(1);
    setErrors(found);
    requestAnimationFrame(() => document.getElementById(fieldId(first))?.focus());
    return true;
  };

  const handleStepClick = (number) => {
    if (number < step || !openUnfinished()) {
      setErrors({});
      setStep(number);
    }
  };

  const send = async () => {
    try {
      const { ids, revision, error } = await onSubmit(form);
      if (error) {
        setErrors({ submit: error });
        return;
      }
      setRequest({ ids, title: form.name, revision, edit: true });
    } catch {
      setErrors({ submit: 'Your changes could not be sent. Check your connection and try again.' });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (step === 1) {
      handleStepClick(2);
    } else if (!openUnfinished()) {
      if (changes.length === 0 && !editing) {
        setErrors({ submit: 'Nothing has changed yet. Change something before sending it for approval.' });
        return;
      }
      setErrors({});
      startSubmitting(send);
    }
  };

  const headingClass = 'text-2xl font-semibold text-[#1A1A1A] focus:outline-none focus-visible:shadow-none';

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="data-element-edit-page">
      <div className="max-w-5xl mx-auto px-6 py-8">
        <Breadcrumbs
          items={
            editing
              ? [
                  { label: 'Approval Management', href: '/approval-management' },
                  { label: editing.ticketId, href: ticketHref },
                  { label: 'Edit' },
                ]
              : [
                  { label: 'Metadata Repository', href: '/repository' },
                  { label: element.name, href: recordHref },
                  { label: 'Edit' },
                ]
          }
        />

        <div className="mb-6">
          <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A]">
            {editing ? 'Edit Submission' : 'Edit Data Element'}
          </h1>
          <p className="mt-1 text-sm text-gray-600" data-testid={editing ? 'editing-tickets' : 'editing-record'}>
            {editing ? (
              <>
                Editing <span className="font-semibold text-[#1A1A1A]">{editing.ticketId}</span>, changes to{' '}
                {element.name}. Resubmitting makes it revision {editing.revision}.
              </>
            ) : (
              <>
                Editing <span className="font-semibold text-[#1A1A1A]">{element.name}</span> from the Metadata
                Repository.
              </>
            )}
          </p>
        </div>

        <Stepper steps={steps} current={step} reached={2} isComplete={isComplete} onSelect={handleStepClick} />

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-lg border border-gray-200"
          data-testid={`stage-${step}`}
        >
          <div className="p-6 sm:p-8">
            <div className="mb-6">
              <h2 ref={headingRef} tabIndex={-1} className={headingClass}>
                {steps[step - 1].label}
              </h2>
              <p className="mt-1 text-sm text-gray-600">{steps[step - 1].description}</p>
            </div>

            {step === 1 && (
              <>
                {state ? <TicketState state={state} /> : <EditNotice name={element.name} kind="data element" />}
                <ElementFields bind={bind} divisions={divisions} options={options} />
              </>
            )}

            {step === 2 && (
              <div>
                <Section
                  title="What You Changed"
                  description="Approvers see each change next to what the repository has now."
                  testId="review-changes"
                >
                  {changes.length > 0 ? (
                    <ChangeList changes={changes} />
                  ) : (
                    <p className="p-4 sm:px-6 border border-dashed border-gray-300 rounded-lg text-sm text-gray-600">
                      Nothing has changed yet.{' '}
                      <button
                        type="button"
                        onClick={() => handleStepClick(1)}
                        className="rounded font-medium text-[#1A1A1A] underline decoration-[#A7D129] decoration-2 underline-offset-4"
                        data-testid="back-to-fields-button"
                      >
                        Change a field
                      </button>
                    </p>
                  )}
                </Section>

                <Section
                  title="Approval"
                  description="The division that owns the data element after the change approves it, then a metadata specialist."
                  testId="element-approval"
                >
                  <ApprovalList>
                    <ApprovalRow
                      icon={form.dataOwner ? Building2 : CircleAlert}
                      title={form.dataOwner || 'No data owner yet'}
                      items={[{ id: element.id, name: form.name || element.name }]}
                      division={owner}
                    />
                  </ApprovalList>
                </Section>

                <Section
                  title={`Used In (${usedInDatasets.length})`}
                  description={
                    usedInDatasets.length > 0
                      ? 'Once approved, the change shows in every dataset that uses this data element.'
                      : 'No dataset in the repository uses this data element yet.'
                  }
                  testId="review-used-in"
                >
                  {usedInDatasets.length > 0 && (
                    <ul className="flex flex-wrap gap-2">
                      {usedInDatasets.map((dataset) => (
                        <li key={dataset.id}>
                          <Link
                            href={`/repository/dataset/${dataset.id}`}
                            target="_blank"
                            className="inline-flex items-center h-9 px-3 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:border-[#A7D129] transition-colors"
                            data-testid={`used-in-${dataset.id}`}
                          >
                            {dataset.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </Section>
              </div>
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
              <Button variant="secondary" onClick={() => handleStepClick(1)} data-testid="previous-button">
                Previous
              </Button>
            )}
            <Button type="submit" disabled={submitting} data-testid="save-continue-button">
              {step === 1
                ? 'Continue'
                : editing
                  ? submitting
                    ? 'Resubmitting…'
                    : 'Resubmit'
                  : submitting
                    ? 'Sending…'
                    : 'Send for Approval'}
            </Button>
          </div>
        </form>

        <RequestSubmittedDialog
          open={request !== null}
          request={request}
          onClose={() => leave(backHref)}
          onViewRequests={() => leave(ticketHref ?? `/approval-management/${request.ids[0]}`)}
          onCloseAutoFocus={() => headingRef.current?.focus({ preventScroll: true })}
        />
        <DiscardChangesDialog
          open={leaving !== null}
          description={
            editing
              ? 'Nothing you changed here is kept, and the ticket stays as it is.'
              : `Nothing you changed here is kept, and ${element.name} stays as it is.`
          }
          onDiscard={() => {
            const { proceed } = leaving;
            setLeaving(null);
            proceed();
          }}
          onKeepEditing={() => setLeaving(null)}
        />
      </div>
    </div>
  );
};

export default DataElementEdit;
