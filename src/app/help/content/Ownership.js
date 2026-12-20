import { Area, Arrow, Box, Diagram, Label, Line } from '../Diagram';
import { CardGrid, DocLink, InfoCard, List, P, Section, Table } from '../DocParts';
import { topicHref } from '../topics';

// PRD sections 4 and 5, AD-2, AD-3 and AD-6: who is responsible for a dataset or data element.

export const sections = [
  { id: 'owner-division', title: 'The owner division' },
  { id: 'eligible', title: 'Which divisions can own data' },
  { id: 'producer', title: 'Owner and producer' },
  { id: 'governance-panel', title: 'Who you see on a record' },
  { id: 'changes', title: 'When people change' },
];
const title = Object.fromEntries(sections.map(({ id, title }) => [id, title]));

const OwnershipDiagram = () => (
  <Diagram
    height={324}
    testId="diagram-ownership"
    label="Finance has a data steward, who approves first, and a data owner, who approves second. The division owns the dataset Monthly Receivables Report and the data element Days Past Due. The metadata specialist council gives the final approval for every division."
    caption="A division owns its datasets and data elements through two people: its data steward and its data owner. The metadata specialist council checks everything last, whichever division owns it."
  >
    <Area x={0} y={0} w={260} h={232} title="Finance" />
    <Box x={16} y={40} w={228} h={72} title="Data steward" sub="Day-to-day care · approves first" />
    <Box x={16} y={144} w={228} h={72} title="Data owner" sub="Head of division · approves second" />
    <Arrow points={[[130, 112], [130, 144]]} />

    <Line points={[[260, 116], [320, 116]]} />
    <Arrow points={[[320, 116], [320, 60], [380, 60]]} />
    <Arrow points={[[320, 116], [320, 172], [380, 172]]} />
    <Label x={290} y={116} text="owns" width={40} />

    <Box x={380} y={24} w={260} h={72} title="Monthly Receivables Report" sub="Dataset" tone="dataset" />
    <Box x={380} y={136} w={260} h={72} title="Days Past Due" sub="Data element" tone="element" />

    <Box x={0} y={264} w={640} h={56} title="Metadata specialist council" sub="Final approval for every division" tone="ink" />
    <Arrow points={[[510, 264], [510, 208]]} label="final check" labelAt={[510, 236]} labelWidth={76} />
  </Diagram>
);

const Ownership = () => (
  <>
    <Section id="owner-division" title={title['owner-division']}>
      <P>
        When you add a dataset or a data element, you choose its <strong className="font-semibold text-[#1A1A1A]">Data
        Owner</strong>: the division responsible for it. Responsibility sits with the division rather than with one person,
        so it stays clear when people move on. Each division names two people:
      </P>
      <CardGrid>
        <InfoCard title="Data steward">
          Looks after the division’s data day to day. The first to review anything submitted in the division’s name.
        </InfoCard>
        <InfoCard title="Data owner">
          The head of the division, accountable for its data. Reviews after the data steward has approved.
        </InfoCard>
        <InfoCard title="Metadata specialist">
          Not part of a division. Any member of the council gives the final approval, checking quality and duplicates
          across divisions.
        </InfoCard>
      </CardGrid>
      <OwnershipDiagram />
      <P>
        A dataset and the data elements in it can have different owner divisions. Each is approved by its own division,
        so Risk Management decides on its data element even when it sits in a Finance report.
      </P>
    </Section>

    <Section id="eligible" title={title.eligible}>
      <List>
        <li>
          Any division that isn’t hidden can be chosen as an owner. One with both a data steward and a data owner is{' '}
          <strong className="font-semibold text-[#1A1A1A]">Complete</strong> in the Admin Panel. One that lacks either
          still can own data: its approvals skip the missing step, and go straight to a metadata specialist when it has
          neither.
        </li>
        <li>Each division has at most one data steward and one data owner.</li>
        <li>
          One person can hold roles in several divisions, and can be both the data steward and the data owner of the same
          division. They then approve twice, once in each role.
        </li>
      </List>
    </Section>

    <Section id="producer" title={title.producer}>
      <P>
        A data element also records its <strong className="font-semibold text-[#1A1A1A]">Data Producer</strong>: the
        division that produces the data, for example the one whose system captures it. It gives context only.
      </P>
      <Table
        caption="Owner division compared with producer division"
        columns={['Compared on', 'Owner division', 'Producer division']}
        rows={[
          ['On', 'Every dataset and data element', 'Data elements'],
          ['Means', 'Responsible and accountable for it', 'Produces or captures the data'],
          ['Approves it', 'Yes: its data steward, then its data owner', 'No'],
          ['Can be any division', 'Any that isn’t hidden', 'Any that isn’t hidden'],
        ]}
      />
    </Section>

    <Section id="governance-panel" title={title['governance-panel']}>
      <P>
        The governance panel on the right of every dataset and data element page shows who is responsible and how it got
        there.
      </P>
      <Table
        caption="Fields of the governance panel"
        columns={['Field', 'What it shows']}
        rows={[
          ['Confidentiality Level', 'How carefully it must be handled, as a C1 to C4 badge'],
          ['Data Owner', 'The owner division’s data owner'],
          ['Data Steward', 'The owner division’s data steward'],
          ['Metadata Specialist', 'Who gave the final approval'],
          ['Approved Date', 'When it became active'],
          ['Submitted By', 'Who submitted it, with the division they were in at the time. If a platform administrator has since changed it in the Admin Panel, it names them instead'],
          ['Submitted Date', 'When it was submitted, or when the administrator changed it'],
        ]}
      />
    </Section>

    <Section id="changes" title={title.changes}>
      <P>
        Data stewards and data owners are set once on the division, in the{' '}
        <DocLink href={topicHref('admin-panel')}>Admin Panel</DocLink>, not on each record. When one changes, every record
        of that division follows at once.
      </P>
      <List>
        <li>
          Approval steps still waiting for the old steward or owner move to the new person, so no ticket is left with
          someone who has left the role. Decisions already made stay with whoever made them, and the ticket’s history
          records the move.
        </li>
        <li>
          If the new steward or owner sent one of those tickets themselves, their step isn’t approved automatically: it
          waits for them to approve it, like any other.
        </li>
        <li>A data steward or data owner can be replaced but not removed, so waiting steps always have someone.</li>
        <li>To stop a division owning new data, a platform administrator hides it.</li>
        <li>Someone who is a division’s data steward or data owner can’t be deactivated until another person takes over.</li>
      </List>
    </Section>
  </>
);

export default Ownership;
