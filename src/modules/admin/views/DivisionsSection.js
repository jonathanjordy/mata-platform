'use client';

import { useState } from 'react';
import { CircleCheck, CircleDashed, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import Button from '@/components/Button';
import { SearchSelectField, TextField } from '@/components/FormFields';
import {
  ActionMessage,
  ConfirmDialog,
  EmptyRow,
  FilterMenu,
  FixedValue,
  FormDialog,
  HeaderRow,
  IconButton,
  Notice,
  RowMenu,
  SearchField,
  SectionHeader,
  ShownCount,
  Status,
  Table,
  UsedBy,
  matches,
  passesFilters,
  plural,
  useAdminAction,
  withCounts,
} from './AdminParts';

const missingRoles = (division) =>
  [!division.dataSteward && 'data steward', !division.dataOwner && 'data owner'].filter(Boolean).join(' or ');

// A division is Complete once it has a data steward and a data owner (AD-2). An Incomplete one can still own data:
// its approvals skip the missing step (PRD AP-48). A hidden one can't be picked for anything new (AD-5).
const isComplete = (division) => Boolean(division.dataSteward && division.dataOwner);
const DivisionStatus = ({ division }) => {
  if (division.hidden) return <Status icon={EyeOff} detail="Can’t be picked for anything new">Hidden</Status>;
  if (isComplete(division)) return <Status icon={CircleCheck} tone="good">Complete</Status>;
  return (
    <Status icon={CircleDashed} detail={`No ${missingRoles(division)}: approvals skip that step`}>
      Incomplete
    </Status>
  );
};

const FILTERS = [
  {
    id: 'status',
    label: 'Status',
    options: [
      { id: 'complete', label: 'Complete', test: (division) => isComplete(division) && !division.hidden },
      { id: 'incomplete', label: 'Incomplete', test: (division) => !isComplete(division) && !division.hidden },
      { id: 'hidden', label: 'Hidden', test: (division) => division.hidden },
    ],
  },
  {
    id: 'missing',
    label: 'Missing',
    options: [
      { id: 'no-steward', label: 'No data steward', test: (division) => !division.dataSteward },
      { id: 'no-owner', label: 'No data owner', test: (division) => !division.dataOwner },
    ],
  },
];

/** What a role change does to approval steps already waiting (AD-3). */
const handoverNote = (division, form, people, waiting) => {
  const nameOf = (id) => people.find((person) => person.id === id)?.name;
  return [
    ['steward', 'dataStewardId', 'data steward'],
    ['owner', 'dataOwnerId', 'data owner'],
  ]
    .filter(([, field]) => division?.[field] && form[field] && form[field] !== division[field])
    .map(([role, field, title]) => {
      const count = waiting[division.name]?.[role] ?? 0;
      return count > 0
        ? `${plural(count, 'step is', 'steps are')} waiting for ${nameOf(division[field])} as ${title}. ${count === 1 ? 'It moves' : 'They move'} to ${nameOf(form[field])}, and the ticket history records it.`
        : `Nothing is waiting for ${nameOf(division[field])} as ${title}. Anything that would have reached them goes to ${nameOf(form[field])} instead.`;
    });
};

const DivisionDialog = ({ editing, people, waiting, isBusy, onSave, onClose }) => {
  const division = editing === 'new' ? null : editing;
  const [form, setForm] = useState({
    name: division?.name ?? '',
    dataStewardId: division?.dataStewardId ?? '',
    dataOwnerId: division?.dataOwnerId ?? '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);

  // Active people can hold a role, plus whoever holds it now. The division's own people come first.
  const own = division ? `In ${division.name}` : null;
  const options = people
    .filter((person) => person.active || [division?.dataStewardId, division?.dataOwnerId].includes(person.id))
    .map((person) => ({
      value: person.id,
      label: person.name,
      detail: person.active ? person.division : `${person.division} · Deactivated`,
      // A new division has no people yet, so its list needs no groups.
      group: division ? (person.divisionId === division.id ? own : 'Everyone else') : undefined,
    }))
    .sort((a, b) => (a.group === own) === (b.group === own) ? 0 : a.group === own ? -1 : 1);
  const bind = (field) => ({
    id: `division-${field}`,
    value: form[field],
    error: errors[field],
    onChange: (value) => {
      setForm((current) => ({ ...current, [field]: value }));
      setErrors((current) => ({ ...current, [field]: undefined }));
    },
  });

  const submit = async () => {
    const found = {};
    if (!form.name.trim()) found.name = 'Enter a name for the division.';
    // AD-2: a role can be handed over, not left empty.
    if (division?.dataStewardId && !form.dataStewardId) found.dataStewardId = 'Choose who takes over as data steward.';
    if (division?.dataOwnerId && !form.dataOwnerId) found.dataOwnerId = 'Choose who takes over as data owner.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const result = await onSave({ id: division?.id, name: form.name, dataSteward: form.dataStewardId, dataOwner: form.dataOwnerId });
    if (result.error) setError(result.error);
    else onClose();
  };

  const notes = handoverNote(division, form, people, waiting);
  return (
    <FormDialog
      open
      title={division ? `Edit ${division.name}` : 'Add Division'}
      description="The data steward and data owner approve whatever the division owns. A division is complete once it has both. Without one, approvals skip that step."
      error={error}
      isBusy={isBusy}
      submitLabel={division ? 'Save Changes' : 'Add Division'}
      onCancel={onClose}
      onSubmit={submit}
      testId="division-dialog"
    >
      {division && division.usedBy > 0 ? (
        <FixedValue label="Name" value={division.name} hint={`Used by ${plural(division.usedBy, 'record')}, so its name can’t change yet.`} />
      ) : (
        <TextField {...bind('name')} label="Name" required placeholder="Divisi …" />
      )}
      {/* AD-2: once set, a role can be handed over but not emptied, so "Not set" is offered only while it is empty. */}
      <SearchSelectField
        {...bind('dataStewardId')}
        label="Data Steward"
        placeholder="Not set"
        searchPlaceholder="Search people or divisions"
        allowEmpty={!division?.dataStewardId}
        options={options}
        hint="First approver for the division’s datasets and data elements. One person can steward several divisions."
      />
      <SearchSelectField
        {...bind('dataOwnerId')}
        label="Data Owner"
        placeholder="Not set"
        searchPlaceholder="Search people or divisions"
        allowEmpty={!division?.dataOwnerId}
        options={options}
        hint="The head of the division, who approves after the data steward."
      />
      {notes.map((note) => (
        <Notice key={note} testId="division-handover-note">
          {note}
        </Notice>
      ))}
    </FormDialog>
  );
};

/** PRD 6.8: every division, with its data steward and data owner. */
const DivisionsSection = ({ divisions, people, waiting, onSave, onSetHidden, onDelete }) => {
  const { run, isBusy, message, setMessage } = useAdminAction();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState([]);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const shown = divisions.filter(
    (division) => passesFilters(division, FILTERS, filters) && matches(query, division.name, division.dataSteward, division.dataOwner),
  );

  const save = (input) =>
    run(
      () => onSave(input),
      ({ moved }) =>
        `Saved ${input.name.trim()}.${moved ? ` Waiting steps in ${plural(moved, 'ticket')} moved to the new person.` : ''}`,
      { showError: false },
    );

  const toggleHidden = (division) => {
    setMessage(null);
    run(
      () => onSetHidden({ id: division.id, hidden: !division.hidden }),
      () => (division.hidden ? `${division.name} can be picked again.` : `${division.name} is hidden. Records that name it still show it.`),
    );
  };

  const askDelete = (division) =>
    setConfirm({
      title: `Delete ${division.name}?`,
      description: 'Nothing uses it, so it can be deleted. This can’t be undone.',
      label: 'Delete Division',
      run: async () => {
        await run(() => onDelete({ id: division.id }), () => `Deleted ${division.name}.`);
        setConfirm(null);
      },
    });

  return (
    <>
      <SectionHeader
        title="Divisions"
        description="The organization’s divisions, and who approves for each. A division is complete once it has a data steward and a data owner. An incomplete one can still own data: its approvals skip the missing step, straight to a metadata specialist when it has neither."
        action={
          <Button onClick={() => setEditing('new')} data-testid="add-division-button">
            <Plus className="w-5 h-5" aria-hidden="true" />
            Add Division
          </Button>
        }
      />
      <ActionMessage message={message} />

      <div className="flex flex-col lg:flex-row lg:items-center gap-4 mt-8">
        <SearchField value={query} onChange={setQuery} placeholder="Search divisions or people" label="Search divisions" testId="division-search" />
        <FilterMenu groups={withCounts(FILTERS, divisions)} selected={filters} onChange={setFilters} label="Filter divisions" testId="division-filter" />
        <ShownCount shown={shown.length} total={divisions.length} noun="division" />
      </div>

      <Table testId="divisions-table">
        <HeaderRow>
          <th className="px-4 sm:px-6 py-4">Division</th>
          <th className="hidden md:table-cell px-6 py-4">Data Steward</th>
          <th className="hidden md:table-cell px-6 py-4">Data Owner</th>
          <th className="hidden sm:table-cell px-6 py-4">Status</th>
          <th className="hidden xl:table-cell px-6 py-4">Used By</th>
          <th className="px-2 py-4">
            <span className="sr-only">Actions</span>
          </th>
        </HeaderRow>
        <tbody className="divide-y divide-gray-100">
          {shown.length === 0 && <EmptyRow columns={6}>No divisions match.</EmptyRow>}
          {shown.map((division) => {
            const deletable = division.usedBy === 0 && division.people === 0;
            return (
              <tr key={division.id} className="hover:bg-gray-50 transition-colors" data-testid={`division-${division.id}`}>
                <td className="px-4 sm:px-6 py-4 align-top">
                  <p className={`text-sm font-medium ${division.hidden ? 'text-gray-500' : 'text-[#1A1A1A]'}`}>{division.name}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{plural(division.people, 'person', 'people')}</p>
                  <div className="md:hidden mt-2 space-y-1 text-xs text-gray-600">
                    <p>Data steward: {division.dataSteward ?? 'Not set'}</p>
                    <p>Data owner: {division.dataOwner ?? 'Not set'}</p>
                  </div>
                  <div className="sm:hidden mt-2">
                    <DivisionStatus division={division} />
                  </div>
                </td>
                <td className="hidden md:table-cell px-6 py-4 align-top text-sm">
                  {division.dataSteward ? <span className="text-gray-900">{division.dataSteward}</span> : <span className="text-gray-500">Not set</span>}
                </td>
                <td className="hidden md:table-cell px-6 py-4 align-top text-sm">
                  {division.dataOwner ? <span className="text-gray-900">{division.dataOwner}</span> : <span className="text-gray-500">Not set</span>}
                </td>
                <td className="hidden sm:table-cell px-6 py-4 align-top">
                  <DivisionStatus division={division} />
                </td>
                <td className="hidden xl:table-cell px-6 py-4 align-top whitespace-nowrap">
                  <UsedBy count={division.usedBy} />
                </td>
                <td className="px-2 py-2 align-top text-right whitespace-nowrap">
                  <IconButton
                    icon={Pencil}
                    label={`Edit ${division.name}`}
                    onClick={() => {
                      setMessage(null);
                      setEditing(division);
                    }}
                    testId={`edit-division-${division.id}`}
                  />
                  <RowMenu
                    label={`More actions for ${division.name}`}
                    testId={`division-menu-${division.id}`}
                    actions={[
                      division.hidden
                        ? { id: 'show', label: 'Show', hint: 'Offer it again in forms', icon: Eye, onSelect: () => toggleHidden(division) }
                        : { id: 'hide', label: 'Hide', hint: 'Stop offering it for anything new', icon: EyeOff, onSelect: () => toggleHidden(division) },
                      {
                        id: 'delete',
                        label: 'Delete',
                        hint: deletable ? 'Nothing uses it' : 'It is in use, so it can only be hidden',
                        icon: Trash2,
                        disabled: !deletable,
                        onSelect: () => askDelete(division),
                      },
                    ]}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>

      {editing && (
        <DivisionDialog
          key={editing === 'new' ? 'new' : editing.id}
          editing={editing}
          people={people}
          waiting={waiting}
          isBusy={isBusy}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog confirm={confirm} isBusy={isBusy} onCancel={() => setConfirm(null)} />
    </>
  );
};

export default DivisionsSection;
