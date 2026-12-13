'use client';

import { useState } from 'react';
import { CircleCheck, CircleSlash, Pencil, Plus, UserCheck, UserX } from 'lucide-react';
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
  RowMenu,
  SearchField,
  SectionHeader,
  ShownCount,
  Status,
  Table,
  Tag,
  matches,
  passesFilters,
  plural,
  useAdminAction,
  withCounts,
} from './AdminParts';

/** Every role someone holds, as short labels. */
const rolesOf = (person) => [
  ...(person.isPlatformAdministrator ? ['Platform administrator'] : []),
  ...(person.isCatalogAdministrator ? ['Catalog administrator'] : []),
  ...(person.isMetadataSpecialist ? ['Metadata specialist'] : []),
  ...person.stewardOf.map((division) => `Data steward · ${division}`),
  ...person.ownerOf.map((division) => `Data owner · ${division}`),
];

const PersonDialog = ({ editing, divisions, isBusy, onSave, onClose }) => {
  const person = editing === 'new' ? null : editing;
  const [name, setName] = useState('');
  const [divisionId, setDivisionId] = useState(person?.divisionId ?? '');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);

  const options = divisions
    .filter((division) => !division.hidden || division.id === person?.divisionId)
    .map((division) => ({ value: division.id, label: division.name, detail: plural(division.people, 'person', 'people') }));
  const roles = person ? rolesOf(person) : [];

  const submit = async () => {
    const found = {};
    if (!person && !name.trim()) found.name = 'Enter their name.';
    if (!divisionId) found.divisionId = 'Select their division.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const result = await onSave({ id: person?.id, name: person?.name ?? name, divisionId });
    if (result.error) setError(result.error);
    else onClose();
  };

  return (
    <FormDialog
      open
      title={person ? `Edit ${person.name}` : 'Add Person'}
      description={
        person
          ? 'Move them to another division. Their roles are set in Divisions and in the Roles sections.'
          : 'Add someone who uses GAMMA. Give them roles afterwards, in Divisions and in the Roles sections.'
      }
      error={error}
      isBusy={isBusy}
      submitLabel={person ? 'Save Changes' : 'Add Person'}
      onCancel={onClose}
      onSubmit={submit}
      testId="person-dialog"
    >
      {person ? (
        <FixedValue label="Name" value={person.name} hint="Names can’t be changed yet." />
      ) : (
        <TextField
          id="person-name"
          label="Name"
          required
          value={name}
          error={errors.name}
          onChange={(value) => {
            setName(value);
            setErrors((current) => ({ ...current, name: undefined }));
          }}
        />
      )}
      <SearchSelectField
        id="person-division"
        label="Division"
        required
        placeholder="Select division"
        searchPlaceholder="Search divisions"
        value={divisionId}
        error={errors.divisionId}
        options={options}
        onChange={(value) => {
          setDivisionId(value);
          setErrors((current) => ({ ...current, divisionId: undefined }));
        }}
        hint="The division they work in. It is shown as the division they submit from."
      />
      {person && (
        <div>
          <p className="text-sm font-medium text-[#1A1A1A]">Roles</p>
          {roles.length > 0 ? (
            <div className="flex flex-wrap gap-2 mt-2">
              {roles.map((role) => (
                <Tag key={role}>{role}</Tag>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-gray-500">No roles. They can search, browse and submit metadata.</p>
          )}
        </div>
      )}
    </FormDialog>
  );
};

const FILTERS = [
  {
    id: 'status',
    label: 'Status',
    options: [
      { id: 'active', label: 'Active', test: (person) => person.active },
      { id: 'deactivated', label: 'Deactivated', test: (person) => !person.active },
    ],
  },
  {
    id: 'roles',
    label: 'Roles',
    options: [
      { id: 'platform-administrator', label: 'Platform administrator', test: (person) => person.isPlatformAdministrator },
      { id: 'catalog-administrator', label: 'Catalog administrator', test: (person) => person.isCatalogAdministrator },
      { id: 'metadata-specialist', label: 'Metadata specialist', test: (person) => person.isMetadataSpecialist },
      { id: 'data-steward', label: 'Data steward', test: (person) => person.stewardOf.length > 0 },
      { id: 'data-owner', label: 'Data owner', test: (person) => person.ownerOf.length > 0 },
      { id: 'no-roles', label: 'No roles', test: (person) => rolesOf(person).length === 0 },
    ],
  },
];

const CAN_DEACTIVATE = 'They can no longer use GAMMA';

/** AD-6: why someone can't be deactivated, or what deactivating does. */
const deactivateHint = (person, currentUser) => {
  if (person.name === currentUser) return 'You can’t deactivate yourself';
  const divisions = [...person.stewardOf, ...person.ownerOf];
  if (divisions.length > 0) return `First choose someone else to look after ${divisions.join(', ')}`;
  return CAN_DEACTIVATE;
};

/** PRD 6.8: everyone who uses GAMMA, with their division and every role they hold. */
const UsersSection = ({ people, divisions, taken, currentUser, onSave, onSetActive }) => {
  const { run, isBusy, message, setMessage } = useAdminAction();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState([]);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const shown = people.filter(
    (person) => passesFilters(person, FILTERS, filters) && matches(query, person.name, person.division, ...rolesOf(person)),
  );

  const save = (input) =>
    run(() => onSave(input), () => (input.id ? `Saved ${input.name}.` : `Added ${input.name.trim()}.`), { showError: false });

  const askDeactivate = (person) => {
    const groups = [
      person.isMetadataSpecialist && 'the metadata specialist council',
      person.isCatalogAdministrator && 'the catalog administrators',
      person.isPlatformAdministrator && 'the platform administrators',
    ].filter(Boolean);
    const tickets = taken[person.name] ?? 0;
    setConfirm({
      title: `Deactivate ${person.name}?`,
      description: 'They can no longer use GAMMA. Their name stays on everything they submitted or decided. You can reactivate them later.',
      warning:
        [
          groups.length > 0 && `They leave ${groups.join(', ')}, and don’t get those roles back if reactivated.`,
          tickets > 0 && `The ${plural(tickets, 'ticket')} they took ${tickets === 1 ? 'is' : 'are'} released, so another specialist can take ${tickets === 1 ? 'it' : 'them'}.`,
        ]
          .filter(Boolean)
          .join(' ') || null,
      label: 'Deactivate',
      run: async () => {
        await run(
          () => onSetActive({ id: person.id, active: false }),
          ({ released }) => `Deactivated ${person.name}.${released ? ` Released ${plural(released, 'ticket')}.` : ''}`,
        );
        setConfirm(null);
      },
    });
  };

  const reactivate = (person) => {
    setMessage(null);
    run(() => onSetActive({ id: person.id, active: true }), () => `Reactivated ${person.name}.`);
  };

  return (
    <>
      <SectionHeader
        title="Users"
        description="Everyone who uses GAMMA, the division they work in, and every role they hold."
        action={
          <Button onClick={() => setEditing('new')} data-testid="add-person-button">
            <Plus className="w-5 h-5" aria-hidden="true" />
            Add Person
          </Button>
        }
      />
      <ActionMessage message={message} />

      <div className="flex flex-col lg:flex-row lg:items-center gap-4 mt-8">
        <SearchField value={query} onChange={setQuery} placeholder="Search names, divisions or roles" label="Search people" testId="person-search" />
        <FilterMenu groups={withCounts(FILTERS, people)} selected={filters} onChange={setFilters} label="Filter people" testId="person-filter" />
        <ShownCount shown={shown.length} total={people.length} noun="person" many="people" />
      </div>

      <Table testId="people-table">
        <HeaderRow>
          <th className="px-4 sm:px-6 py-4">Name</th>
          <th className="hidden md:table-cell px-6 py-4">Division</th>
          <th className="hidden lg:table-cell px-6 py-4">Roles</th>
          <th className="hidden sm:table-cell px-6 py-4">Status</th>
          <th className="px-2 py-4">
            <span className="sr-only">Actions</span>
          </th>
        </HeaderRow>
        <tbody className="divide-y divide-gray-100">
          {shown.length === 0 && <EmptyRow columns={5}>No people match.</EmptyRow>}
          {shown.map((person) => {
            const roles = rolesOf(person);
            return (
              <tr key={person.id} className="hover:bg-gray-50 transition-colors" data-testid={`person-${person.id}`}>
                <td className="px-4 sm:px-6 py-4 align-top">
                  <p className={`text-sm font-medium ${person.active ? 'text-[#1A1A1A]' : 'text-gray-500'}`}>
                    {person.name}
                    {person.name === currentUser && <span className="font-normal text-gray-500"> (you)</span>}
                  </p>
                  <p className="md:hidden mt-0.5 text-xs text-gray-500">{person.division}</p>
                  {roles.length > 0 && (
                    <div className="lg:hidden flex flex-wrap gap-1.5 mt-2">
                      {roles.map((role) => (
                        <Tag key={role}>{role}</Tag>
                      ))}
                    </div>
                  )}
                </td>
                <td className="hidden md:table-cell px-6 py-4 align-top text-sm text-gray-600">{person.division}</td>
                <td className="hidden lg:table-cell px-6 py-4 align-top">
                  {roles.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5" data-testid={`person-roles-${person.id}`}>
                      {roles.map((role) => (
                        <Tag key={role}>{role}</Tag>
                      ))}
                    </div>
                  ) : (
                    <span className="text-sm text-gray-500">None</span>
                  )}
                </td>
                <td className="hidden sm:table-cell px-6 py-4 align-top">
                  {person.active ? (
                    <Status icon={CircleCheck} tone="good">
                      Active
                    </Status>
                  ) : (
                    <Status icon={CircleSlash}>Deactivated</Status>
                  )}
                </td>
                <td className="px-2 py-2 align-top text-right whitespace-nowrap">
                  <IconButton
                    icon={Pencil}
                    label={`Edit ${person.name}`}
                    onClick={() => {
                      setMessage(null);
                      setEditing(person);
                    }}
                    testId={`edit-person-${person.id}`}
                  />
                  <RowMenu
                    label={`More actions for ${person.name}`}
                    testId={`person-menu-${person.id}`}
                    actions={[
                      person.active
                        ? {
                            id: 'deactivate',
                            label: 'Deactivate',
                            hint: deactivateHint(person, currentUser),
                            icon: UserX,
                            disabled: deactivateHint(person, currentUser) !== CAN_DEACTIVATE,
                            onSelect: () => askDeactivate(person),
                          }
                        : { id: 'reactivate', label: 'Reactivate', hint: 'They can use GAMMA again', icon: UserCheck, onSelect: () => reactivate(person) },
                    ]}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>

      {editing && (
        <PersonDialog
          key={editing === 'new' ? 'new' : editing.id}
          editing={editing}
          divisions={divisions}
          isBusy={isBusy}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog confirm={confirm} isBusy={isBusy} onCancel={() => setConfirm(null)} />
    </>
  );
};

export default UsersSection;
