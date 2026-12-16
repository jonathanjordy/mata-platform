'use client';

import { useState } from 'react';
import { CircleCheck, CircleSlash, KeyRound, Pencil, Plus, UserCheck, UserX } from 'lucide-react';
import Button from '@/components/Button';
import { SearchSelectField, TextField } from '@/components/FormFields';
import {
  ActionMessage,
  ConfirmDialog,
  EmptyRow,
  FilterMenu,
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
import PasswordDialog from './PasswordDialog';
import { isEmail } from '../email';

/** Every role someone holds, as short labels. */
const rolesOf = (person) => [
  ...(person.isPlatformAdministrator ? ['Platform administrator'] : []),
  ...(person.isMetadataSpecialist ? ['Metadata specialist'] : []),
  ...person.stewardOf.map((division) => `Data steward · ${division}`),
  ...person.ownerOf.map((division) => `Data owner · ${division}`),
];

const PersonDialog = ({ editing, divisions, isBusy, onSave, onClose }) => {
  const person = editing === 'new' ? null : editing;
  const [email, setEmail] = useState(person?.email ?? '');
  const [name, setName] = useState(person?.name ?? '');
  const [divisionId, setDivisionId] = useState(person?.divisionId ?? '');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);

  const options = divisions
    .filter((division) => !division.hidden || division.id === person?.divisionId)
    .map((division) => ({ value: division.id, label: division.name, detail: plural(division.people, 'person', 'people') }));
  const roles = person ? rolesOf(person) : [];

  const submit = async () => {
    const found = {};
    if (!email.trim()) found.email = 'Enter their email.';
    else if (!isEmail(email)) found.email = 'Enter a full email address, such as name@company.com.';
    if (!name.trim()) found.name = 'Enter their name.';
    if (!divisionId) found.divisionId = 'Select their division.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const result = await onSave({ id: person?.id, email, name, divisionId });
    if (result.error) setError(result.error);
    else onClose();
  };

  return (
    <FormDialog
      open
      title={person ? `Edit ${person.name}` : 'Add Person'}
      description={
        person
          ? 'Change their email or name, or move them to another division. Their roles are set in Divisions and in the Roles sections.'
          : 'Add someone who uses Mata. You get a password to give them. Set their roles afterwards, in Divisions and in the Roles sections.'
      }
      error={error}
      isBusy={isBusy}
      submitLabel={person ? 'Save Changes' : 'Add Person'}
      onCancel={onClose}
      onSubmit={submit}
      testId="person-dialog"
    >
      <TextField
        id="person-email"
        label="Email"
        type="email"
        required
        value={email}
        error={errors.email}
        hint={person ? 'They sign in with this email. If you change it, they use the new one from their next sign-in.' : 'They sign in with this email.'}
        onChange={(value) => {
          setEmail(value);
          setErrors((current) => ({ ...current, email: undefined }));
        }}
      />
      <TextField
        id="person-name"
        label="Name"
        required
        value={name}
        error={errors.name}
        hint={person ? 'A new name shows everywhere they appear, including tickets they sent or decided on.' : undefined}
        onChange={(value) => {
          setName(value);
          setErrors((current) => ({ ...current, name: undefined }));
        }}
      />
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
      { id: 'metadata-specialist', label: 'Metadata specialist', test: (person) => person.isMetadataSpecialist },
      { id: 'data-steward', label: 'Data steward', test: (person) => person.stewardOf.length > 0 },
      { id: 'data-owner', label: 'Data owner', test: (person) => person.ownerOf.length > 0 },
      { id: 'no-roles', label: 'No roles', test: (person) => rolesOf(person).length === 0 },
    ],
  },
];

const CAN_DEACTIVATE = 'They can no longer use Mata';

/** AD-6: why someone can't be deactivated, or what deactivating does. */
const deactivateHint = (person, currentUser) => {
  if (person.id === currentUser) return 'You can’t deactivate yourself';
  const divisions = [...person.stewardOf, ...person.ownerOf];
  if (divisions.length > 0) return `First choose someone else to look after ${divisions.join(', ')}`;
  return CAN_DEACTIVATE;
};

/** PRD 6.8: everyone who uses Mata, with their division, every role they hold and their email. */
const UsersSection = ({ people, divisions, taken, currentUser, onSave, onResetPassword, onSetActive }) => {
  const { run, isBusy, message, setMessage } = useAdminAction();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState([]);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [made, setMade] = useState(null); // { person, password }: a password Mata just made, to pass on

  const shown = people.filter(
    (person) => passesFilters(person, FILTERS, filters) && matches(query, person.name, person.email, person.division, ...rolesOf(person)),
  );

  const save = async (input) => {
    const name = input.name.trim();
    const result = await run(() => onSave(input), () => (input.id ? `Saved ${name}.` : `Added ${name}.`), { showError: false });
    if (result.password) setMade({ person: { name, email: input.email.trim().toLowerCase() }, password: result.password });
    return result;
  };

  const askResetPassword = (person) =>
    setConfirm({
      title: `Reset ${person.name}’s password?`,
      description:
        'Mata makes a new password for you to give them. Their current one stops working at once, and they are signed out everywhere.',
      label: 'Reset Password',
      run: async () => {
        const { password } = await run(() => onResetPassword({ id: person.id }), () => `Reset ${person.name}’s password.`);
        setConfirm(null);
        if (password) setMade({ person, password });
      },
    });

  const askDeactivate = (person) => {
    const groups = [
      person.isMetadataSpecialist && 'the metadata specialist council',
      person.isPlatformAdministrator && 'the platform administrators',
    ].filter(Boolean);
    const tickets = taken[person.id] ?? 0;
    setConfirm({
      title: `Deactivate ${person.name}?`,
      description: 'They can no longer use Mata. Their name stays on everything they submitted or decided. You can reactivate them later.',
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
        description="Everyone who uses Mata, the division they work in, every role they hold, and the email they sign in with."
        action={
          <Button onClick={() => setEditing('new')} data-testid="add-person-button">
            <Plus className="w-5 h-5" aria-hidden="true" />
            Add Person
          </Button>
        }
      />
      <ActionMessage message={message} />

      <div className="flex flex-col lg:flex-row lg:items-center gap-4 mt-8">
        <SearchField value={query} onChange={setQuery} placeholder="Search names, emails, divisions or roles" label="Search people" testId="person-search" />
        <FilterMenu groups={withCounts(FILTERS, people)} selected={filters} onChange={setFilters} label="Filter people" testId="person-filter" />
        <ShownCount shown={shown.length} total={people.length} noun="person" many="people" />
      </div>

      <Table testId="people-table">
        <HeaderRow>
          <th className="px-4 sm:px-6 py-4">Name</th>
          <th className="hidden md:table-cell px-6 py-4">Division</th>
          <th className="hidden lg:table-cell px-6 py-4">Roles</th>
          <th className="hidden lg:table-cell px-6 py-4">Email</th>
          <th className="hidden sm:table-cell px-6 py-4">Status</th>
          <th className="px-2 py-4">
            <span className="sr-only">Actions</span>
          </th>
        </HeaderRow>
        <tbody className="divide-y divide-gray-100">
          {shown.length === 0 && <EmptyRow columns={6}>No people match.</EmptyRow>}
          {shown.map((person) => {
            const roles = rolesOf(person);
            return (
              <tr key={person.id} className="hover:bg-gray-50 transition-colors" data-testid={`person-${person.id}`}>
                <td className="px-4 sm:px-6 py-4 align-top">
                  <p className={`text-sm font-medium ${person.active ? 'text-[#1A1A1A]' : 'text-gray-500'}`}>
                    {person.name}
                    {person.id === currentUser && <span className="font-normal text-gray-500"> (you)</span>}
                  </p>
                  <p className="md:hidden mt-0.5 text-xs text-gray-500">{person.division}</p>
                  <p className="lg:hidden mt-0.5 text-xs text-gray-500 break-all">{person.email}</p>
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
                <td className="hidden lg:table-cell px-6 py-4 align-top text-sm text-gray-600" data-testid={`person-email-${person.id}`}>
                  {person.email}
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
                    actions={
                      person.active
                        ? [
                            {
                              id: 'reset-password',
                              label: 'Reset Password',
                              hint: person.id === currentUser ? 'You can’t reset your own' : 'Make a new password to give them',
                              icon: KeyRound,
                              disabled: person.id === currentUser,
                              onSelect: () => askResetPassword(person),
                            },
                            {
                              id: 'deactivate',
                              label: 'Deactivate',
                              hint: deactivateHint(person, currentUser),
                              icon: UserX,
                              disabled: deactivateHint(person, currentUser) !== CAN_DEACTIVATE,
                              onSelect: () => askDeactivate(person),
                            },
                          ]
                        : [{ id: 'reactivate', label: 'Reactivate', hint: 'They can use Mata again', icon: UserCheck, onSelect: () => reactivate(person) }]
                    }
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
      {made && <PasswordDialog person={made.person} password={made.password} onClose={() => setMade(null)} />}
    </>
  );
};

export default UsersSection;
