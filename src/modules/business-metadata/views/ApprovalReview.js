import { Building2, CircleAlert, CircleCheck, UserRound } from 'lucide-react';
import Field from '@/components/Field';
import ChangeTag from './ChangeTag';
import ElementsTable from './ElementsTable';

const initials = (name) =>
  name
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('');

/** A person's role and name beside their initials, or `empty` when there is nobody. Use inside a <dl>. */
const Person = ({ role, name, empty = 'Not set' }) => (
  <div className="min-w-0">
    <dt className="pl-14 text-xs font-medium text-gray-500">{role}</dt>
    <dd className="relative pl-14 mt-0.5 text-sm font-medium text-[#1A1A1A]">
      <span
        className={`absolute left-0 bottom-0 flex items-center justify-center w-10 h-10 rounded-full text-sm font-semibold ${
          name ? 'bg-[#1A1A1A] text-white' : 'border border-dashed border-gray-300 text-gray-500'
        }`}
        aria-hidden="true"
      >
        {name ? initials(name) : <UserRound className="w-5 h-5" />}
      </span>
      <span className="block truncate" title={name}>
        {name ?? empty}
      </span>
    </dd>
  </div>
);

const IconTile = ({ icon: Icon, className = 'text-[#1A1A1A]' }) => (
  <span
    className={`flex items-center justify-center shrink-0 w-10 h-10 bg-gray-100 rounded-lg ${className}`}
    aria-hidden="true"
  >
    <Icon className="w-5 h-5" />
  </span>
);

export const ApprovalList = ({ children }) => (
  <ul className="border border-gray-200 rounded-lg divide-y divide-gray-200 overflow-hidden">{children}</ul>
);

/**
 * Where approval goes when the division lacks a data steward or data owner (PRD AP-48): that step is skipped, and with
 * neither it goes straight to a metadata specialist. Null when it has both.
 */
const skippedSteps = (division) => {
  if (!division || (division.dataSteward && division.dataOwner)) return null;
  if (!division.dataSteward && !division.dataOwner) {
    return 'This division has no data steward or data owner yet, so a metadata specialist approves it directly.';
  }
  return division.dataOwner
    ? 'This division has no data steward yet, so its data owner approves first, then a metadata specialist.'
    : 'This division has no data owner yet, so it goes from its data steward straight to a metadata specialist.';
};

/** One division, the `items` it approves, and who approves them. Every row lines up in the same three columns. */
export const ApprovalRow = ({ icon = Building2, title, items, division, testId }) => (
  <li
    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_12rem_12rem] items-center gap-x-6 gap-y-5 p-4 sm:p-6 hover:bg-gray-50 transition-colors"
    data-testid={testId}
  >
    <div className="flex items-start gap-4 min-w-0 sm:col-span-full lg:col-span-1">
      <IconTile icon={icon} />
      <div className="min-w-0">
        <h4 className="text-base font-semibold text-[#1A1A1A] break-words">{title}</h4>
        <ul className="flex flex-wrap gap-2 mt-2">
          {items.map(({ id, name }) => (
            <li
              key={id}
              className="max-w-full px-2 py-0.5 bg-white border border-[#A7D129] rounded text-xs font-medium text-[#5A7416] [overflow-wrap:anywhere]"
            >
              {name}
            </li>
          ))}
        </ul>
        {skippedSteps(division) && (
          <p className="mt-3 text-sm text-gray-600" data-testid={testId ? `${testId}-skipped` : 'approval-skipped'}>
            {skippedSteps(division)}
          </p>
        )}
      </div>
    </div>
    <dl className="contents">
      <Person role="Data Owner Approver" name={division?.dataOwner} empty={division ? 'No data owner' : 'Not set'} />
      <Person role="Data Steward" name={division?.dataSteward} empty={division ? 'No data steward' : 'Not set'} />
    </dl>
  </li>
);

/** A titled part of the page. Each fades in a little after the one above it, in the given `order`. */
const Section = ({ order, title, description, action, testId, children }) => (
  <section
    className="border-t border-gray-200 mt-6 pt-6 first:border-t-0 first:mt-0 first:pt-0 motion-safe:[animation:fadeIn_0.3s_ease-out_backwards]"
    style={{ animationDelay: `${order * 60}ms` }}
    data-testid={testId}
  >
    <div className="flex items-start justify-between gap-4 mb-4">
      <div className="min-w-0">
        <h3 className="text-base font-semibold text-[#1A1A1A]">{title}</h3>
        {description && <p className="mt-1 text-sm text-gray-600">{description}</p>}
      </div>
      {action}
    </div>
    {children}
  </section>
);

/** What sending an edit of a repository dataset does to one item, in words (PRD 6.2). */
const editEffectOf = (change, isRepository) => {
  if (change === 'removed') return isRepository ? 'Leaves the dataset' : 'Not added after all';
  if (change === 'added') return 'From the repository, already approved';
  if (change === 'new') return 'New: goes to its division\u2019s data steward';
  if (change === 'changed') return 'Its own fields changed: goes for approval';
  return 'Only its data elements changed: goes for approval';
};

/** What resubmitting does to one item, in words (PRD AP-37, AP-38). */
const effectOf = (change, state, isRepository) => {
  if (change === 'removed') return isRepository ? 'Leaves the dataset' : 'Leaves the dataset and its approval ticket';
  if (change === 'added') return 'From the repository, already approved';
  if (change === 'new') return 'Goes to its division\u2019s data steward';
  if (change === 'changed') return 'Starts again from the data steward';
  if (state?.restarts) return `Was ${state.status}: asked again from the data steward`;
  if (state?.status === 'approved') return 'Stays approved';
  return state?.hasApprovals ? 'Keeps its approvals and carries on' : 'Carries on where it was';
};

/** Every item an edit touches, tagged with what happened to it and what resubmitting does to it. */
const ResubmitSummary = ({ form, changes, states, recordEdit }) => {
  const rows = [
    { id: 'dataset', name: form.title, kind: 'Dataset', change: changes.dataset ? 'changed' : 'unchanged', state: states.dataset },
    ...form.elements
      .filter((element) => element.isCustom || changes.elements[element.id] === 'added')
      .map((element) => ({
        id: element.id,
        name: element.name,
        kind: element.isCustom ? 'New data element' : 'Data element',
        change: changes.elements[element.id],
        state: states[element.id],
      })),
    ...changes.removed.map((element) => ({
      id: element.id,
      name: element.name,
      kind: element.isCustom ? 'New data element' : 'Data element',
      change: 'removed',
      isRepository: !element.isCustom,
    })),
  ];

  return (
    <ul className="border border-gray-200 rounded-lg divide-y divide-gray-200 overflow-hidden" data-testid="resubmit-summary">
      {rows.map(({ id, name, kind, change, state, isRepository }) => (
        <li
          key={`${change}-${id}`}
          className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-x-6 gap-y-2 p-4 sm:px-6"
          data-testid={`resubmit-row-${id}`}
        >
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#1A1A1A] [overflow-wrap:anywhere]">
              {name}
              <ChangeTag change={change} />
            </p>
            <p className="mt-0.5 text-xs text-gray-500">{kind}</p>
          </div>
          <p className="text-sm text-gray-700">
            {recordEdit ? editEffectOf(change, isRepository) : effectOf(change, state, isRepository)}
          </p>
        </li>
      ))}
    </ul>
  );
};

/**
 * The last step of Add Metadata: who approves the submission, then everything in it. Nothing here can be changed.
 * While a submission is edited, `changes` and `states` add what resubmitting does to each item. With `recordEdit`,
 * `changes` is an edit of a repository dataset instead (PRD 6.2).
 */
const ApprovalReview = ({ form, divisions, editButton, changes = null, states = null, recordEdit = false }) => {
  const divisionNamed = (name) => divisions.find((division) => division.name === name);

  const newElements = form.elements.filter((element) => element.isCustom); // Existing ones are already approved
  const owners = [...new Set(newElements.map((element) => element.dataOwner).filter(Boolean))].sort();
  const unowned = newElements.filter((element) => !element.dataOwner);

  return (
    <div>
      {changes && (
        <Section
          order={0}
          title={recordEdit ? 'What You Changed' : 'What Resubmitting Does'}
          description={
            recordEdit
              ? 'The dataset goes for approval with these changes. The repository keeps it as it is until they are approved.'
              : 'What you changed starts again from the data steward. Everything else keeps its approvals.'
          }
          testId="review-changes"
        >
          <ResubmitSummary form={form} changes={changes} states={states ?? {}} recordEdit={recordEdit} />
        </Section>
      )}

      <Section
        order={0}
        title="Dataset Approval"
        description="The division that owns the dataset approves it."
        testId="dataset-approval"
      >
        <ApprovalList>
          <ApprovalRow
            icon={form.ownerDivision ? Building2 : CircleAlert}
            title={form.ownerDivision || 'No data owner yet'}
            items={[{ id: 'dataset', name: form.title }]}
            division={divisionNamed(form.ownerDivision)}
          />
        </ApprovalList>
      </Section>

      <Section
        order={1}
        title="Data Element Approval"
        description="Each division approves the new data elements it owns."
        testId="element-approvals"
      >
        {newElements.length > 0 ? (
          <ApprovalList>
            {owners.map((name, index) => (
              <ApprovalRow
                key={name}
                title={name}
                items={newElements.filter((element) => element.dataOwner === name)}
                division={divisionNamed(name)}
                testId={`element-approval-${index}`}
              />
            ))}
            {unowned.length > 0 && (
              <ApprovalRow icon={CircleAlert} title="No data owner yet" items={unowned} testId="unowned-elements" />
            )}
          </ApprovalList>
        ) : (
          <div
            className="flex items-center gap-4 p-4 sm:p-6 border border-gray-200 rounded-lg"
            data-testid="no-new-elements"
          >
            <IconTile icon={CircleCheck} className="text-[#5A7416]" />
            <div className="min-w-0">
              <p className="text-base font-semibold text-[#1A1A1A]">No newly created data elements used</p>
              <p className="mt-0.5 text-sm text-gray-600">Existing ones don&apos;t need approval.</p>
            </div>
          </div>
        )}
      </Section>

      <Section order={2} title="Dataset Information" action={editButton(1)} testId="review-dataset">
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_12rem_12rem] gap-x-6 gap-y-4">
          <Field label="Dataset Title">
            <span className="font-semibold">{form.title}</span>
          </Field>
          <Field label="Dataset Type">
            <span className="badge badge-dataset">{form.type}</span>
          </Field>
          <Field label="Data Owner">{form.ownerDivision || 'Not set'}</Field>
          <Field label="Dataset Definition" className="sm:col-span-2 lg:col-span-1">
            {form.definition}
          </Field>
          <Field label="Confidentiality Level">
            {form.confidentialityLevel ? (
              <span className={`badge badge-c${form.confidentialityLevel.slice(-1)}`}>{form.confidentialityLevel}</span>
            ) : (
              'Not set'
            )}
          </Field>
          <Field label="Dataset Aliases" className="sm:col-span-2 lg:col-span-3">
            {form.aliases.length > 0 ? (
              <span className="flex flex-wrap gap-2">
                {form.aliases.map((alias) => (
                  <span
                    key={alias}
                    className="max-w-full px-3 py-1 bg-gray-50 border border-gray-200 rounded-lg font-mono text-gray-700 [overflow-wrap:anywhere]"
                  >
                    {alias}
                  </span>
                ))}
              </span>
            ) : (
              'None'
            )}
          </Field>
          <Field label="Technical Metadata Information" className="sm:col-span-2 lg:col-span-3 whitespace-pre-line">
            {form.technicalMetadata}
          </Field>
        </dl>
      </Section>

      <Section
        order={3}
        title={`Data Elements (${form.elements.length})`}
        action={editButton(2)}
        testId="review-elements"
      >
        <ElementsTable elements={form.elements} changes={changes?.elements} />
      </Section>
    </div>
  );
};

export default ApprovalReview;
