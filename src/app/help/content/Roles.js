import { Arrow, Box, Diagram, Line, Text } from '../Diagram';
import { DocLink, List, No, P, Section, Table, Yes } from '../DocParts';
import { topicHref } from '../topics';

// PRD section 4 and 4.1 (AC-1 to AC-6), with the separation of duties of AP-13 to AP-17 and AP-52.

export const sections = [
  { id: 'roles', title: 'The roles' },
  { id: 'in-the-flow', title: 'Roles along a submission' },
  { id: 'who-can-do-what', title: 'Who can do what' },
  { id: 'assigning', title: 'How someone gets a role' },
  { id: 'fair-reviews', title: 'Rules that keep reviews fair' },
  { id: 'signing-in', title: 'Signing in' },
];
const title = Object.fromEntries(sections.map(({ id, title }) => [id, title]));

const RoleFlow = () => (
  <Diagram
    height={176}
    testId="diagram-role-flow"
    label="A submitter sends a submission. The data steward of each owner division approves it, then that division's data owner, then any one metadata specialist. Then it is active in the repository. Platform administrators choose who holds each role in the Admin Panel."
    caption="Each owner division’s steward and owner decide on their own items, then one metadata specialist decides on the whole submission."
  >
    <Text x={253} y={16} anchor="middle" weight={500} color="#4B5563">Each owner division</Text>
    <Line points={[[134, 32], [134, 24], [372, 24], [372, 32]]} />
    <Text x={454} y={16} anchor="middle" weight={500} color="#4B5563">Any council member</Text>
    <Line points={[[402, 32], [402, 24], [506, 24], [506, 32]]} />

    <Box x={0} y={40} w={104} h={64} title="Submitter" />
    <Box x={134} y={40} w={104} h={64} title="Data steward" />
    <Box x={268} y={40} w={104} h={64} title="Data owner" />
    <Box x={402} y={40} w={104} h={64} title={['Metadata', 'specialist']} />
    <Box x={536} y={40} w={104} h={64} title={['Active in', 'repository']} tone="done" />
    <Arrow points={[[104, 72], [134, 72]]} />
    <Arrow points={[[238, 72], [268, 72]]} />
    <Arrow points={[[372, 72], [402, 72]]} />
    <Arrow points={[[506, 72], [536, 72]]} />

    <Box x={0} y={128} w={640} h={44} title="Platform administrators choose who holds each role, in the Admin Panel" tone="muted" />
  </Diagram>
);

const Roles = () => (
  <>
    <Section id="roles" title={title.roles}>
      <Table
        caption="The roles in Mata"
        columns={['Role', 'Who', 'What they do']}
        rows={[
          ['Platform user', 'Every employee', 'Search and browse metadata and the catalog, and request access in the marketplace'],
          ['Data steward', 'One person per division', 'Looks after the division’s data day to day. Adds and edits metadata. First approver for the division’s datasets and data elements'],
          ['Data owner', 'The head of each division', 'Accountable for the division’s data. Adds and edits metadata. Second approver, after the data steward'],
          ['Metadata specialist', 'A council of several people', 'Adds and edits metadata. Final approver for every division: checks quality, consistency and duplicates. Any one member can decide'],
          ['Platform administrator', 'Mata’s administrators', 'Add and edit metadata, approved like anyone else’s. Manage divisions, people, roles and the lists forms offer, in the Admin Panel'],
        ]}
      />
      <P>
        <strong className="font-semibold text-[#1A1A1A]">Submitter</strong> isn’t a role of its own: it is whoever sends a
        submission through Add Metadata or Edit Metadata. Data stewards, data owners, metadata specialists and platform
        administrators can. Data stewards and data owners belong to a division;{' '}
        <DocLink href={topicHref('ownership')}>Ownership and stewardship</DocLink> explains how.
      </P>
      <P>Edit Metadata is still under development, so nobody can edit what is already in the repository yet.</P>
    </Section>

    <Section id="in-the-flow" title={title['in-the-flow']}>
      <RoleFlow />
    </Section>

    <Section id="who-can-do-what" title={title['who-can-do-what']}>
      <Table
        caption="What each role can do"
        columns={['Can', 'Everyone', 'Steward or owner', 'Metadata specialist', 'Platform admin']}
        rows={[
          ['Search and browse the repository, catalog and marketplace', <Yes key="1" />, <Yes key="2" />, <Yes key="3" />, <Yes key="4" />],
          ['Request access in the marketplace', <Yes key="1" />, <Yes key="2" />, <Yes key="3" />, <Yes key="4" />],
          ['Add and edit metadata, and manage their own tickets', <No key="1" />, <Yes key="2" />, <Yes key="3" />, <Yes key="4" />],
          ['Approve submissions for their division', <No key="1" />, <Yes key="2" />, <No key="3" />, <No key="4" />],
          ['Give the final approval', <No key="1" />, <No key="2" />, <Yes key="3" />, <No key="4" />],
          ['Open the Admin Panel', <No key="1" />, <No key="2" />, <No key="3" />, <Yes key="4" />],
          ['Add metadata by hand, without approval', <No key="1" />, <No key="2" />, <No key="3" />, <Yes key="4" />],
        ]}
      />
      <P>
        If you open a page your roles don’t allow, such as the Admin Panel, Mata says so and tells you who to ask.
      </P>
    </Section>

    <Section id="assigning" title={title.assigning}>
      <List>
        <li>
          A data steward and a data owner are set on their division, in <strong className="font-semibold text-[#1A1A1A]">Admin
          Panel → Divisions</strong>.
        </li>
        <li>
          Metadata specialists and platform administrators are groups. Members are added or removed
          under <strong className="font-semibold text-[#1A1A1A]">Admin Panel → People and Access</strong>.
        </li>
        <li>
          One person can hold several roles. The <strong className="font-semibold text-[#1A1A1A]">Users</strong> table in the
          Admin Panel lists all of them as tags, such as “Data steward of Finance”.
        </li>
        <li>
          The roles themselves are fixed. Administrators choose who holds a role, not what a role can do, and every change of
          who holds a role is recorded.
        </li>
      </List>
    </Section>

    <Section id="fair-reviews" title={title['fair-reviews']}>
      <List>
        <li>
          If you submit as the data steward of a division, that division’s steward step is approved automatically, and marked
          as automatic. The data owner step is never automatic, even when the data owner submits.
        </li>
        <li>
          A metadata specialist can’t take a ticket they submitted: another member of the council has to. Only when they are
          the council’s single member can they approve their own, after the data steward and data owner.
        </li>
        <li>If one person is both steward and owner of a division, they approve twice: once in each role.</li>
        <li>
          What a platform administrator adds or edits through Configure Metadata goes through the same approval as anyone
          else’s. Only Manual Entry in the Admin Panel, with its Bulk Upload, and Edit Metadata in the Admin Panel skip it.
        </li>
        <li>
          Who approves isn’t a setting. It is always the owner division’s steward and owner, then a metadata specialist. See{' '}
          <DocLink href={topicHref('approvals')}>How approval works</DocLink>.
        </li>
      </List>
    </Section>

    <Section id="signing-in" title={title['signing-in']}>
      <P>
        Sign in with your email and the password a platform administrator gave you. The first time, Mata asks you to choose your
        own. If you forget it, ask an administrator to reset it. Once you are in, Mata shows what your roles allow, such as the tickets waiting for
        you in Incoming Approval. Your name is at the top right of the header: click it to sign out. You stay signed in for
        seven days.
      </P>
    </Section>
  </>
);

export default Roles;
