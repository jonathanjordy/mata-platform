import { CircleCheck, CircleDashed, EyeOff } from 'lucide-react';
import { Callout, DocLink, List, P, Section, Table, Ui } from '../DocParts';
import { topicHref } from '../topics';

// PRD section 6.8 and its rules AD-1 to AD-8. The list values shown are the Admin Panel's own, as they are now.

export const sections = [
  { id: 'access', title: 'Who can open it' },
  { id: 'layout', title: 'How it is laid out' },
  { id: 'divisions', title: 'Divisions' },
  { id: 'users', title: 'Users' },
  { id: 'roles', title: 'Roles' },
  { id: 'lists', title: 'Metadata lists' },
  { id: 'not-here', title: 'What isn’t set here' },
];
const title = Object.fromEntries(sections.map(({ id, title }) => [id, title]));

const LIST_NAMES = [
  ['dataDomains', 'Data Domains', 'Every new data element'],
  ['dataTypes', 'Data Types', 'Every new data element'],
  ['datasetTypes', 'Dataset Types', 'Every new dataset'],
  ['confidentialityLevels', 'Confidentiality Levels', 'Datasets and data elements, and badges everywhere'],
  ['elementCategories', 'Data Element Categories', 'Nothing yet: data elements have no category for now'],
];

// The division statuses as the Divisions table shows them.
const Status = ({ icon: Icon, good = false, children }) => (
  <span className="inline-flex items-center gap-2 whitespace-nowrap">
    <Icon className={`w-4 h-4 shrink-0 ${good ? 'text-[#5A7416]' : 'text-gray-500'}`} aria-hidden="true" />
    <span className={good ? 'text-gray-900' : 'text-gray-600'}>{children}</span>
  </span>
);

const AdminPanel = ({ lists }) => (
  <>
    <Section id="access" title={title.access}>
      <P>
        Only platform administrators can open the Admin Panel, from <Ui>Configure → Admin Panel</Ui> in the menu. Anyone else
        sees who the administrators are, so they know who to ask.
      </P>
      <P>
        There is always at least one platform administrator: the last one can’t be removed or deactivated, and nobody can
        remove or deactivate themselves. Another administrator has to.
      </P>
    </Section>

    <Section id="layout" title={title.layout}>
      <P>
        Sections are listed on the left, in three groups; the chosen section fills the right. On a phone the sections become
        a row above the content. Every change applies at once: Add Metadata offers the new values straight away, and
        approvals follow the new people.
      </P>
      <Table
        caption="Sections of the Admin Panel"
        columns={['Section', 'Group', 'What you do there']}
        rows={[
          ['Divisions', 'Organization', 'Add, rename and hide divisions, and set each one’s data steward and data owner'],
          ['Users', 'Organization', 'Add people, set their division, and deactivate them'],
          ['Metadata Specialists', 'Roles', 'Choose the members of the council that gives final approvals'],
          ['Catalog Administrators', 'Roles', 'Choose who will run Catalog Management'],
          ['Platform Administrators', 'Roles', 'Choose who can open the Admin Panel'],
          ['Data Domains, Data Types, Dataset Types, Confidentiality Levels, Data Element Categories', 'Metadata Lists', 'Set the values forms offer'],
        ]}
      />
      <P>
        Before a change takes effect, its section says what it will do, such as how many waiting approval steps move to a new
        person. An action a rule doesn’t allow is greyed out, with the reason next to it.
      </P>
    </Section>

    <Section id="divisions" title={title.divisions}>
      <P>
        The Divisions table shows each division’s data steward, data owner and status. Filter it by status, or to the
        divisions missing a steward or owner.
      </P>
      <Table
        caption="Division statuses"
        columns={['Status', 'Meaning']}
        rows={[
          [<Status key="c" icon={CircleCheck} good>Complete</Status>, 'Has a data steward and a data owner'],
          [<Status key="i" icon={CircleDashed}>Incomplete</Status>, 'Lacks a data steward or a data owner. It can still own data: its approvals skip the missing step'],
          [<Status key="h" icon={EyeOff}>Hidden</Status>, 'No longer offered in forms. Records that already name it keep it'],
        ]}
      />
      <List>
        <li>
          Edit a division to set its data steward and data owner. The pickers can be searched by name or division, and list
          the division’s own people first.
        </li>
        <li>
          When a steward or owner changes, every approval step waiting for the old person moves to the new one. Decisions
          already made stay with whoever made them. See <DocLink href={topicHref('ownership') + '#changes'}>When people change</DocLink>.
        </li>
        <li>A steward or owner can be replaced but not removed. To stop a division owning data, hide it.</li>
        <li>A division that records use can only be hidden; one that nothing uses can be deleted.</li>
      </List>
    </Section>

    <Section id="users" title={title.users}>
      <List>
        <li>Add a person and choose their division. Their division is the one they submit from.</li>
        <li>
          Every role a person holds shows as a tag, such as “Data steward of Divisi Kredit”. Search by name, division or role,
          and filter by status or role.
        </li>
        <li>
          People are deactivated, never deleted, so tickets and history keep their names. Deactivating someone takes them off
          the metadata specialist council and the administrator groups; reactivating them doesn’t give those back.
        </li>
        <li>A division’s data steward or data owner can’t be deactivated until someone else takes over the role.</li>
      </List>
    </Section>

    <Section id="roles" title={title.roles}>
      <P>
        <Ui>Metadata Specialists</Ui>, <Ui>Catalog Administrators</Ui> and <Ui>Platform Administrators</Ui> each list their
        members. Add someone from the users list, or remove them.
      </P>
      <List>
        <li>
          When someone leaves the metadata specialist council, the tickets they took are released so another member can take
          them. Their decisions stay. The council always keeps at least one member.
        </li>
        <li>
          Data stewards and data owners have no section of their own, because they belong to a division: set them under
          Divisions.
        </li>
        <li>
          What each role is allowed to do is fixed. See <DocLink href={topicHref('roles')}>Roles and permissions</DocLink>.
        </li>
      </List>
    </Section>

    <Section id="lists" title={title.lists}>
      <P>
        Each list holds the values people pick from in forms, in the order they are offered. Each value shows how many
        records use it. Add, rename, hide or delete values, and reorder them by dragging a value’s handle or with the arrow
        keys.
      </P>
      <Table
        caption="Metadata lists and their values"
        columns={['List', 'Values now', 'Used by']}
        rows={LIST_NAMES.map(([key, name, usedBy]) => [
          name,
          lists[key]
            .filter((value) => !value.hidden)
            .map((value) => (value.label ? `${value.name} · ${value.label}` : value.name))
            .join(', '),
          usedBy,
        ])}
      />
      <List>
        <li>
          A value that records use can’t be deleted, only hidden. A hidden value disappears from new picks but stays on the
          records that have it, even when they are edited.
        </li>
        <li>A list always keeps at least one value people can pick.</li>
        <li>Renaming a value renames it everywhere it is used.</li>
        <li>
          There are exactly four confidentiality levels, one for each badge color. Their names and descriptions can change;
          levels can’t be added or deleted.
        </li>
      </List>
      <Callout title="In this sample version">
        <p>Only values and divisions that nothing uses yet can be renamed, and a person’s name is fixed once they are added. Both will change once GAMMA has a database.</p>
      </Callout>
    </Section>

    <Section id="not-here" title={title['not-here']}>
      <List>
        <li>
          <strong className="font-semibold text-[#1A1A1A]">The approval rules</strong>: the order of steps, automatic steward
          approval, and that nobody approves their own submission. They are governance rules, and switching them off would
          weaken the audit trail.
        </li>
        <li>
          <strong className="font-semibold text-[#1A1A1A]">Ticket ID prefixes</strong> DG-DS and DG-DE, because changing them
          would break references to existing tickets.
        </li>
        <li>
          <strong className="font-semibold text-[#1A1A1A]">What each role can do.</strong> It changes only with a reviewed
          release of GAMMA.
        </li>
        <li>
          <strong className="font-semibold text-[#1A1A1A]">Data sources and scans</strong>, which belong in Catalog
          Management, with passwords kept in server settings, never in GAMMA.
        </li>
        <li>Your own profile and account settings, which will sit under your name in the header once sign-in exists.</li>
      </List>
    </Section>
  </>
);

export default AdminPanel;
