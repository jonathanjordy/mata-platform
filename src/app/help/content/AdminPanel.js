import { CircleCheck, CircleDashed, EyeOff } from 'lucide-react';
import { DocLink, List, P, Section, Table, Ui } from '../DocParts';
import { topicHref } from '../topics';

// PRD section 6.8 and its rules AD-1 to AD-8, AP-51, AP-53 and AP-54. The list values shown are the Admin Panel's own, as they are now.

export const sections = [
  { id: 'access', title: 'Who can open it' },
  { id: 'layout', title: 'How it is laid out' },
  { id: 'manual-entry', title: 'Manual entry' },
  { id: 'bulk-upload', title: 'Bulk upload' },
  { id: 'edit-metadata', title: 'Edit metadata' },
  { id: 'archive-metadata', title: 'Archive metadata' },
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
          ['Manual Entry', 'Metadata Records', 'Add a dataset or a data element without approval, or many at once with Bulk Upload'],
          ['Edit Metadata', 'Metadata Records', 'Change a dataset or a data element already in the Metadata Repository, without approval'],
          ['Archive Metadata', 'Metadata Records', 'Archive a dataset or a data element, bring it back, or delete it for good, without approval'],
          ['Divisions', 'People and Access', 'Add, rename and hide divisions, and set each one’s data steward and data owner'],
          ['Users', 'People and Access', 'Add people, set their division, reset their password, and deactivate them'],
          ['Metadata Specialists', 'People and Access', 'Choose the members of the council that gives final approvals'],
          ['Platform Administrators', 'People and Access', 'Choose who can open the Admin Panel'],
          ['Data Domains, Data Types, Dataset Types, Confidentiality Levels', 'Metadata Lists', 'Set the values forms offer'],
        ]}
      />
      <P>
        Before a change takes effect, its section says what it will do, such as how many waiting approval steps move to a new
        person. An action a rule doesn’t allow is greyed out, with the reason next to it.
      </P>
    </Section>

    <Section id="manual-entry" title={title['manual-entry']}>
      <P>
        <Ui>Manual Entry</Ui>, at the top of the list, adds a dataset with its data elements, or a data element on its own,
        straight to the Metadata Repository. Nobody is asked to approve it, so check it before you confirm: everyone sees it
        at once.
      </P>
      <List>
        <li>The fields and checks are the same as in <DocLink href={topicHref('add-metadata')}>Adding metadata</DocLink>.</li>
        <li>
          Add a division and a data domain first: every record needs a division to own it, and every data element a data
          domain. Until both exist, Manual Entry and Bulk Upload say what is missing, with a link to each section.
        </li>
        <li>
          The record names you as its submitter, and as the data steward, data owner and metadata specialist who approved it.
          It still belongs to the division you choose as its data owner.
        </li>
        <li>
          It gets a ticket in Approval Management that is approved from the start, with <Ui>Manual Entry</Ui> as its
          submission type.
        </li>
        <li>
          Later changes to it go for approval like any other edit, unless you make them in{' '}
          <DocLink href="#edit-metadata">Edit Metadata</DocLink>.
        </li>
        <li>
          To have metadata reviewed first, use <Ui>Configure Metadata</Ui> in the Metadata Repository instead. What you add or
          edit there is approved like anyone else’s.
        </li>
      </List>
    </Section>

    <Section id="bulk-upload" title={title['bulk-upload']}>
      <P>
        To add many datasets and data elements at once, choose <Ui>Bulk Upload</Ui> at the top of Manual Entry. As with
        Manual Entry, nobody is asked to approve them, and they name you as their submitter and approver.
      </P>
      <List>
        <li>
          Choose <Ui>Download Template</Ui> for an Excel file with three sheets. <Ui>Read Me</Ui> explains every column, with
          examples. Fill in <Ui>Datasets</Ui> and <Ui>Data Elements</Ui>, one row per record; you can leave one of them empty.
        </li>
        <li>
          In a dataset’s Data Elements column, write the names of its data elements, separated by semicolons. Those already in
          the Metadata Repository need no row of their own.
        </li>
        <li>
          Upload the file to see everything in it before anything is added. If a row has a problem, the preview says where it
          is and what to fix: correct it in Excel, save, and upload the file again.
        </li>
        <li>The whole file is added, or nothing. <Ui>Add to Repository</Ui> shows once every row is right.</li>
        <li>
          Download a new template after you change divisions or metadata lists, so its dropdowns offer the values you have now.
        </li>
        <li>One file can hold up to 200 datasets and 1,000 data elements, and be up to 4 MB.</li>
      </List>
    </Section>

    <Section id="edit-metadata" title={title['edit-metadata']}>
      <P>
        <Ui>Edit Metadata</Ui>, under Manual Entry, changes a dataset or a data element already in the Metadata Repository.
        Nobody is asked to approve the change, so everyone sees it as soon as you save it.
      </P>
      <List>
        <li>
          Choose <Ui>Dataset</Ui> or <Ui>Data Element</Ui>, find the record by its name or data owner, and choose{' '}
          <Ui>Edit</Ui>. It opens in the same form as Manual Entry, filled in.
        </li>
        <li>
          Change what needs changing. A dataset can also gain data elements, picked from the repository or new, and lose
          some; the ones it loses stay in the repository.
        </li>
        <li>
          Choose <Ui>Review</Ui> to see every change before it is saved, then <Ui>Confirm and Save Metadata</Ui>.
        </li>
        <li>
          The record’s approval stays as it was: its data steward, data owner, metadata specialist and approved date don’t
          change. You become its submitter, with today as its submitted date.
        </li>
        <li>
          A record whose changes are already waiting for approval can’t be edited here until that ticket is approved,
          archived or cancelled. Its Edit button is greyed out and names the ticket.
        </li>
      </List>
    </Section>

    <Section id="archive-metadata" title={title['archive-metadata']}>
      <P>
        <Ui>Archive Metadata</Ui>, under Edit Metadata, takes a dataset or a data element out of use without deleting it.
        Nobody is asked to approve it: it happens as soon as you confirm.
      </P>
      <List>
        <li>
          Choose <Ui>Dataset</Ui> or <Ui>Data Element</Ui>. The list shows every record, archived ones too, each marked{' '}
          <Ui>Archived</Ui> with when and by whom. Search by name or data owner, or use <Ui>Status</Ui> to show only active or
          only archived ones.
        </li>
        <li>
          Open a row’s menu, the three dots at its end. <Ui>View</Ui> opens the record’s page in a new tab, and{' '}
          <Ui>Archive</Ui> archives it. An archived record offers <Ui>View</Ui>, <Ui>Unarchive</Ui> and{' '}
          <Ui>Delete Permanently</Ui> instead.
        </li>
        <li>
          An archived record leaves the Metadata Repository, Search and every form, so nobody can find, pick or edit it. Its
          own page still opens, marked as archived. Unarchiving brings it back as it was.
        </li>
        <li>
          Archiving a dataset leaves its data elements as they are. A dataset that lists an archived data element keeps it,
          marked <Ui>Archived</Ui>.
        </li>
        <li>
          An archived data element keeps its name: nobody can give that name to a new data element, and the form says the
          name belongs to an archived one.
        </li>
        <li>
          A record whose changes are waiting for approval can’t be archived until that ticket is approved, archived or
          cancelled. Its Archive option is greyed out and names the ticket.
        </li>
        <li>
          Only an archived record can be deleted, and only after you type its full name, with the same capitals. Deleting
          can’t be undone. A deleted dataset’s data elements stay in the repository; a deleted data element is taken out of
          every dataset that lists it, and its name is free again. Its tickets stay in Approval Management, which says it
          was deleted.
        </li>
        <li>
          A data element that a dataset ticket waiting for approval lists can’t be deleted until that ticket is concluded,
          since approving it would add the data element to the dataset.
        </li>
      </List>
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
        <li>Renaming a division renames it everywhere it is used, on records and tickets alike.</li>
        <li>
          A division that records use, archived and deleted ones included, can only be hidden; one that nothing uses can be
          deleted.
        </li>
      </List>
    </Section>

    <Section id="users" title={title.users}>
      <List>
        <li>
          Add a person with their email, name and division. They sign in with the email, so no two people can have the same
          one. Their division is the one they submit from.
        </li>
        <li>
          Mata then makes a password for them and shows it once: copy it and give it to them. They choose their own when they
          first sign in.
        </li>
        <li>
          If someone forgets their password, choose <strong className="font-semibold text-[#1A1A1A]">Reset Password</strong> in
          the menu at the end of their row. Mata makes a new one for you to give them, and signs them out everywhere. Another
          administrator has to reset yours.
        </li>
        <li>
          Edit a person to change their email or name, or move them to another division. A new name shows everywhere they appear,
          including tickets they sent or decided on. A new division applies only to what they send from then on: tickets
          they already sent keep the old one. Two people can’t have the same name.
        </li>
        <li>
          Every role a person holds shows as a tag, such as “Data steward of Finance”. Search by name, email, division or role,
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
        <Ui>Metadata Specialists</Ui> and <Ui>Platform Administrators</Ui> each list their members. Add someone from the users list, or remove them.
      </P>
      <List>
        <li>
          When someone leaves the metadata specialist council, the tickets they took are released so another member can take
          them. Their decisions stay. The council always keeps at least one member. A new Mata starts with its first
          administrator as the only member, so there is always someone to give the final approval.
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
          A value that records use, archived and deleted ones included, can’t be deleted, only hidden. A hidden value disappears from new picks but stays on the
          records that have it, even when they are edited.
        </li>
        <li>A list always keeps at least one value people can pick.</li>
        <li>Renaming a value renames it everywhere it is used.</li>
        <li>
          There are exactly four confidentiality levels, one for each badge color. Their names and descriptions can change;
          levels can’t be added or deleted.
        </li>
      </List>
    </Section>

    <Section id="not-here" title={title['not-here']}>
      <List>
        <li>
          <strong className="font-semibold text-[#1A1A1A]">The approval rules</strong>: the order of steps, automatic steward
          approval, and when a metadata specialist can approve their own submission. They are governance rules, and switching them off would
          weaken the audit trail.
        </li>
        <li>
          <strong className="font-semibold text-[#1A1A1A]">Ticket ID prefixes</strong> DG-DS and DG-DE, because changing them
          would break references to existing tickets.
        </li>
        <li>
          <strong className="font-semibold text-[#1A1A1A]">What each role can do.</strong> It changes only with a reviewed
          release of Mata.
        </li>
        <li>
          <strong className="font-semibold text-[#1A1A1A]">Data sources and scans</strong>, which belong in Catalog
          Management, with passwords kept in server settings, never in Mata.
        </li>
        <li>Your own profile and account settings, which will sit under your name in the header once sign-in exists.</li>
      </List>
    </Section>
  </>
);

export default AdminPanel;
