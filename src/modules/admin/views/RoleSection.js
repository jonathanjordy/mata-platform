'use client';

import { useState } from 'react';
import { Plus, UserMinus } from 'lucide-react';
import Button from '@/components/Button';
import { SearchSelectField } from '@/components/FormFields';
import {
  ActionMessage,
  ConfirmDialog,
  EmptyRow,
  FormDialog,
  HeaderRow,
  IconButton,
  Notice,
  SectionHeader,
  Table,
  plural,
  useAdminAction,
} from './AdminParts';
import { ROLE_INFO } from './sectionInfo';

const AddMemberDialog = ({ info, candidates, isBusy, onAdd, onClose }) => {
  const [personId, setPersonId] = useState('');
  const [fieldError, setFieldError] = useState(null);
  const [error, setError] = useState(null);

  const submit = async () => {
    if (!personId) {
      setFieldError('Select someone to add.');
      return;
    }
    const result = await onAdd(personId);
    if (result.error) setError(result.error);
    else onClose();
  };

  return (
    <FormDialog
      open
      title={`Add a ${info.one}`}
      description="Pick from everyone active in GAMMA. To add someone new, add them in Users first."
      error={error}
      isBusy={isBusy}
      submitLabel="Add Member"
      onCancel={onClose}
      onSubmit={submit}
      testId="add-member-dialog"
    >
      <SearchSelectField
        id="member-person"
        label="Person"
        required
        placeholder="Select person"
        searchPlaceholder="Search people or divisions"
        value={personId}
        error={fieldError}
        options={candidates.map((person) => ({ value: person.id, label: person.name, detail: person.division }))}
        onChange={(value) => {
          setPersonId(value);
          setFieldError(null);
        }}
      />
    </FormDialog>
  );
};

/** PRD 6.8: the members of one role. */
const RoleSection = ({ role, people, taken, currentUser, onSetRole }) => {
  const info = ROLE_INFO[role];
  const { run, isBusy, message, setMessage } = useAdminAction();
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const members = people.filter((person) => person.active && person[info.flag]);
  const candidates = people.filter((person) => person.active && !person[info.flag]);
  const isCouncil = role === 'metadataSpecialist';
  const lastOne = members.length === 1;

  const add = (personId) => {
    const name = people.find((person) => person.id === personId)?.name;
    return run(() => onSetRole({ personId, role, member: true }), () => `${name} is now a ${info.one}.`, { showError: false });
  };

  const askRemove = (person) => {
    const tickets = isCouncil ? (taken[person.name] ?? 0) : 0;
    setConfirm({
      title: `Remove ${person.name}?`,
      description: `${person.name} stops being a ${info.one}. They stay in GAMMA with their other roles.`,
      warning:
        tickets > 0
          ? `${person.name} took ${plural(tickets, 'ticket')}. ${tickets === 1 ? 'It is' : 'They are'} released, so another specialist can take ${tickets === 1 ? 'it' : 'them'}.`
          : null,
      label: 'Remove',
      run: async () => {
        await run(
          () => onSetRole({ personId: person.id, role, member: false }),
          ({ released }) => `${person.name} is no longer a ${info.one}.${released ? ` Released ${plural(released, 'ticket')}.` : ''}`,
        );
        setConfirm(null);
      },
    });
  };

  const removeHint = (person) => {
    if (lastOne) return `The last ${info.one} can’t be removed`;
    if (role === 'platformAdministrator' && person.name === currentUser) return 'You can’t remove yourself';
    return null;
  };

  return (
    <>
      <SectionHeader
        title={info.title}
        description={info.description}
        action={
          <Button
            onClick={() => {
              setMessage(null);
              setAdding(true);
            }}
            disabled={candidates.length === 0}
            data-testid="add-member-button"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            Add Member
          </Button>
        }
      />
      <ActionMessage message={message} />
      <div className="mt-8">
        <Notice testId="role-notice">{info.notice}</Notice>
      </div>

      <Table testId="members-table">
        <HeaderRow>
          <th className="px-4 sm:px-6 py-4">Name</th>
          <th className="hidden sm:table-cell px-6 py-4">Division</th>
          {isCouncil && <th className="hidden md:table-cell px-6 py-4">Tickets Taken</th>}
          <th className="px-2 py-4">
            <span className="sr-only">Actions</span>
          </th>
        </HeaderRow>
        <tbody className="divide-y divide-gray-100">
          {members.length === 0 && <EmptyRow columns={isCouncil ? 4 : 3}>Nobody yet.</EmptyRow>}
          {members.map((person) => (
            <tr key={person.id} className="hover:bg-gray-50 transition-colors" data-testid={`member-${person.id}`}>
              <td className="px-4 sm:px-6 py-4">
                <p className="text-sm font-medium text-[#1A1A1A]">
                  {person.name}
                  {person.name === currentUser && <span className="font-normal text-gray-500"> (you)</span>}
                </p>
                <p className="sm:hidden mt-0.5 text-xs text-gray-500">{person.division}</p>
              </td>
              <td className="hidden sm:table-cell px-6 py-4 text-sm text-gray-600">{person.division}</td>
              {isCouncil && (
                <td className="hidden md:table-cell px-6 py-4 text-sm text-gray-600">
                  {taken[person.name] ? plural(taken[person.name], 'open ticket') : <span className="text-gray-500">None</span>}
                </td>
              )}
              <td className="px-2 py-2 text-right whitespace-nowrap">
                <IconButton
                  icon={UserMinus}
                  label={removeHint(person) ?? `Remove ${person.name}`}
                  disabled={Boolean(removeHint(person))}
                  onClick={() => {
                    setMessage(null);
                    askRemove(person);
                  }}
                  testId={`remove-member-${person.id}`}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {adding && <AddMemberDialog info={info} candidates={candidates} isBusy={isBusy} onAdd={add} onClose={() => setAdding(false)} />}
      <ConfirmDialog confirm={confirm} isBusy={isBusy} onCancel={() => setConfirm(null)} />
    </>
  );
};

export default RoleSection;
