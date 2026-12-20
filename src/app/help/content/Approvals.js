import { KindBadge, StatusBadge } from '@/modules/approvals/views/TicketParts';
import { Area, Arrow, Box, Diagram, Line, Text } from '../Diagram';
import { Callout, Code, DocLink, List, P, Section, Step, Steps, SubHeading, Table, Ui } from '../DocParts';
import { topicHref } from '../topics';

// PRD section 7: the approval workflow, AP-1 to AP-40, written for the people who submit and approve.

export const sections = [
  { id: 'tickets', title: 'Two linked tickets' },
  { id: 'order', title: 'Who approves, and in what order' },
  { id: 'specialist', title: 'The metadata specialist’s review' },
  { id: 'automatic', title: 'Automatic and skipped steps' },
  { id: 'deciding', title: 'Deciding on a ticket' },
  { id: 'rejection', title: 'Rejection and resubmission' },
  { id: 'actions', title: 'Retract, edit and archive' },
  { id: 'statuses', title: 'Ticket statuses' },
  { id: 'example', title: 'A worked example' },
];
const title = Object.fromEntries(sections.map(({ id, title }) => [id, title]));

// AP-5 to AP-12: one branch per owner division, steward then owner, and one specialist for both tickets.
const ApprovalFlow = () => (
  <Diagram
    height={316}
    testId="diagram-approval-flow"
    label="After submitting, the dataset ticket DG-DS-12 goes to the Finance steward, then its owner, then a metadata specialist. At the same time the data element ticket DG-DE-31 has one branch per owner division: Finance and Risk Management, each steward then owner. Once every owner has approved, a metadata specialist approves the data elements first, and the data element ticket waits for dataset approval. When the specialist approves the dataset, the dataset and its data elements become active together."
    caption="Branches run side by side and don’t wait for each other. The metadata specialist approves the data elements first, then the dataset, and both become active together, so neither is ever published without the other."
  >
    <Area x={108} y={0} w={408} h={96} title="Dataset ticket DG-DS-12 · Finance" tone="dataset" />
    <Area x={108} y={116} w={408} h={196} title="Data element ticket DG-DE-31" tone="element" />

    <Box x={0} y={132} w={80} h={52} title="Submit" tone="ink" />
    <Line points={[[80, 158], [96, 158]]} />
    <Line points={[[96, 60], [96, 268]]} />
    <Arrow points={[[96, 60], [120, 60]]} />
    <Arrow points={[[96, 190], [120, 190]]} />
    <Arrow points={[[96, 268], [120, 268]]} />

    <Box x={120} y={34} w={104} h={52} title="Steward" />
    <Box x={248} y={34} w={104} h={52} title="Owner" />
    <Box x={396} y={34} w={108} h={52} title={['Metadata', 'specialist']} />
    <Box x={536} y={34} w={104} h={52} title="Active" sub="Both, together" tone="done" />
    <Arrow points={[[224, 60], [248, 60]]} />
    <Arrow points={[[352, 60], [396, 60]]} />
    <Arrow points={[[504, 60], [536, 60]]} />

    <Text x={120} y={160} size={12} weight={500} color="#4B5563">Finance</Text>
    <Box x={120} y={168} w={104} h={44} title="Steward" />
    <Box x={248} y={168} w={104} h={44} title="Owner" />
    <Arrow points={[[224, 190], [248, 190]]} />

    <Text x={120} y={238} size={12} weight={500} color="#4B5563">Risk Management</Text>
    <Box x={120} y={246} w={104} h={44} title="Steward" />
    <Box x={248} y={246} w={104} h={44} title="Owner" />
    <Arrow points={[[224, 268], [248, 268]]} />

    <Line points={[[352, 190], [374, 190], [374, 268], [352, 268]]} />
    <Arrow points={[[374, 229], [396, 229]]} />
    <Box x={396} y={203} w={108} h={52} title={['Metadata', 'specialist']} />
    <Box x={536} y={203} w={104} h={52} title={['Waiting for', 'dataset']} tone="waiting" />
    <Arrow points={[[504, 229], [536, 229]]} />
    <Arrow points={[[588, 203], [588, 86]]} />

    <Arrow points={[[450, 203], [450, 86]]} label="approved first" labelAt={[450, 106]} labelWidth={96} />
  </Diagram>
);

// AP-19, AP-21, AP-24, AP-26, AP-30 to AP-32.
const StatusFlow = () => (
  <Diagram
    height={300}
    testId="diagram-ticket-statuses"
    label="A submitted ticket is Waiting for approval. When every item is approved it becomes Approved. If an approver rejects an item it becomes Rejected, and if the submitter retracts it, Retracted. From Rejected or Retracted, the submitter can edit and resubmit, which makes it Waiting for approval again, or archive it, which makes it Archived."
    caption="Rejected and Retracted tickets wait for the submitter: edit and resubmit, or archive. A data element ticket becomes Cancelled when every new data element is removed while editing."
  >
    <Arrow points={[[0, 134], [64, 134]]} />
    <Text x={30} y={124} anchor="middle" size={12} weight={500} color="#4B5563">Submit</Text>
    <Box x={64} y={108} w={160} h={52} title={['Waiting for', 'approval']} tone="waiting" />

    <Line points={[[224, 134], [244, 134]]} />
    <Line points={[[244, 34], [244, 224]]} />
    <Arrow points={[[244, 34], [340, 34]]} />
    <Arrow points={[[244, 134], [340, 134]]} />
    <Arrow points={[[244, 224], [340, 224]]} />
    <Text x={287} y={26} anchor="middle" size={12} weight={500} color="#4B5563">all approved</Text>
    <Text x={287} y={126} anchor="middle" size={12} weight={500} color="#4B5563">rejected</Text>
    <Text x={287} y={216} anchor="middle" size={12} weight={500} color="#4B5563">you retract</Text>

    <Box x={340} y={10} w={140} h={48} title="Approved" tone="approved" />

    <Area x={330} y={74} w={160} h={190} title="Submitter’s turn" dashed />
    <Box x={340} y={110} w={140} h={48} title="Rejected" tone="stopped" />
    <Box x={340} y={200} w={140} h={48} title="Retracted" tone="stopped" />

    <Arrow points={[[490, 169], [540, 169]]} />
    <Text x={515} y={160} anchor="middle" size={12} weight={500} color="#4B5563">archive</Text>
    <Box x={540} y={145} w={100} h={48} title="Archived" tone="closed" />

    <Arrow points={[[410, 264], [410, 286], [144, 286], [144, 160]]} label="edit and resubmit" labelAt={[277, 286]} />
  </Diagram>
);

const Approvals = () => (
  <>
    <Section id="tickets" title={title.tickets}>
      <P>Submitting Add Metadata creates up to two tickets, linked to each other.</P>
      <Table
        caption="The two kinds of ticket"
        columns={['', 'Dataset ticket', 'Data element ticket']}
        rows={[
          ['Label', <KindBadge key="ds" kind="dataset" />, <KindBadge key="de" kind="element" />],
          ['ID', <Code key="ds">DG-DS-12</Code>, <Code key="de">DG-DE-31</Code>],
          ['Covers', 'The dataset', 'Every data element created in that submission, together'],
          ['Created', 'Always', 'Only when the dataset has new data elements'],
          ['Approved by', 'The dataset’s owner division, then a metadata specialist', 'Each owner division of the data elements, then a metadata specialist'],
        ]}
      />
      <List>
        <li>Each kind is numbered on its own, so DG-DS-5 and DG-DE-5 are unrelated. Each ticket shows the one it is linked to.</li>
        <li>
          The dataset ticket lists every data element in the dataset: those picked from the repository, which need no
          approval, and the new ones, with where each is in its approval.
        </li>
      </List>
    </Section>

    <Section id="order" title={title.order}>
      <ApprovalFlow />
      <List>
        <li>
          Approvals run in <strong className="font-semibold text-[#1A1A1A]">branches</strong>, one per owner division.
          Within a branch the data steward approves first, then the data owner.
        </li>
        <li>
          Branches don’t wait for each other: the Finance owner can approve while the Risk Management steward
          hasn’t looked yet.
        </li>
        <li>A steward or owner sees all their division’s data elements in a ticket together, but decides on each one.</li>
        <li>The metadata specialist step opens once every owner in the ticket has approved.</li>
        <li>The dataset ticket has a single branch: the dataset’s owner division.</li>
      </List>
    </Section>

    <Section id="specialist" title={title.specialist}>
      <List>
        <li>
          The specialist reviews the submission as a whole. The dataset ticket reaches them only after its data element
          ticket has, or straight away if there is none. Until then, the dataset ticket can go through its steward and owner
          and shows <Ui>Waiting for data elements</Ui>.
        </li>
        <li>
          Any member of the council can take a ticket, and one approval is enough. Taking one of the two linked tickets takes
          the other too, so one person decides on both.
        </li>
        <li>
          The data elements are approved first. A dataset is never published while any of its data elements is still
          waiting. Until then the dataset’s <Ui>Approve</Ui> button is grey; point at it to see why. You can still reject
          the dataset.
        </li>
        <li>
          New data elements are never published without their dataset either. Once all of them are approved, the data
          element ticket shows <StatusBadge status="waiting" waitingForDataset /> until the specialist approves the dataset.
          Then both tickets are approved, and the dataset and its data elements become active together. If the dataset is
          rejected, the data elements keep their approvals and wait for it to be resubmitted; if it is archived, they are
          archived with it. A data element edit has no dataset, so it is published as soon as it is approved.
        </li>
      </List>
    </Section>

    <Section id="automatic" title={title.automatic}>
      <List>
        <li>
          If you submit as the data steward of a division, that division’s steward step is approved automatically, and
          marked as automatic on the ticket.
        </li>
        <li>
          It applies branch by branch. A Finance steward who submits a data element owned by Risk Management
          doesn’t skip the Risk Management steward.
        </li>
        <li>The data owner step is never automatic, even when the data owner submits.</li>
        <li>
          A metadata specialist can’t take a ticket they submitted: another member of the council has to. Only when they are
          the council’s single member can they approve their own, after the data steward and data owner.
        </li>
        <li>
          A division with no data steward or no data owner skips that step. The ticket shows N/A in its place and marks
          the step Skipped. With neither, the item goes straight to a metadata specialist. Who approves is settled when
          the ticket is submitted.
        </li>
        <li>
          A metadata specialist can’t approve a new data element whose name is already in the repository, which happens
          when another submission with that name was approved first. Its Review pop-up says so; reject it, so the
          submitter can rename it or pick the existing one.
        </li>
      </List>
    </Section>

    <Section id="deciding" title={title.deciding}>
      <P>
        <Ui>Approval Management → Incoming Approval</Ui> lists the tickets waiting for your decision, with how many there
        are, and the ones you already decided.
      </P>
      <Steps>
        <Step number={1}>
          Open a ticket. The items waiting for you are marked{' '}
          <span className="inline-block px-2 py-0.5 rounded bg-[#A7D129] text-xs font-semibold text-[#1A1A1A]">Waiting for action</span>.
        </Step>
        <Step number={2}>
          Choose <Ui>Review</Ui> on each of them, the dataset as well as its data elements. The pop-up shows everything
          the submitter filled in, so you read it before you decide.
        </Step>
        <Step number={3}>
          Choose <Ui>Approve</Ui> or <Ui>Reject</Ui> there. A rejection needs a reason: say what is wrong and how to fix it.
        </Step>
      </Steps>
      <Callout title="No approve-all">
        <p>Each item is read and decided on its own. Rejecting one data element doesn’t undo the others.</p>
      </Callout>
    </Section>

    <Section id="rejection" title={title.rejection}>
      <List>
        <li>
          While any item is rejected, the ticket shows <StatusBadge status="rejected" /> and waits for the submitter, who can
          see who rejected what and why.
        </li>
        <li>
          The submitter fixes it with <Ui>Edit</Ui>, in the ticket’s <Ui>Actions</Ui> menu. Edit opens the whole submission
          in the Add Metadata steps, showing where each item is in its approval, and who stopped it and why.
        </li>
        <li>
          While editing, a problematic new data element can be changed, deleted, or swapped for an existing one from the
          repository. A dataset can’t lose its last data element: add its replacement first.
        </li>
        <li>
          The last step tags every item <Ui>Added</Ui>, <Ui>Changed</Ui>, <Ui>Removed</Ui> or <Ui>Unchanged</Ui>, and says what
          resubmitting does to it. Then choose <Ui>Resubmit</Ui>.
        </li>
        <li>
          Resubmitting keeps both ticket IDs and starts a new revision. Changed, new and rejected items start again from the
          data steward; unchanged items keep their approvals. The specialist who took the tickets keeps them.
        </li>
        <li>
          Approvers then see items tagged <Ui>New in revision 2</Ui> or <Ui>Changed in revision 2</Ui>, so they know what to
          look at again. The ticket’s history keeps the decisions of every revision.
        </li>
        <li>
          If the ticket is resubmitted while you have it open, your <Ui>Approve</Ui> or <Ui>Reject</Ui> isn’t saved. A pop-up
          says the ticket has changed: choose <Ui>Reload</Ui> to see the latest version, then decide again.
        </li>
      </List>
    </Section>

    <Section id="actions" title={title.actions}>
      <P>
        Everything a submitter can do to their ticket is in its <Ui>Actions</Ui> menu. The ticket page itself only lets
        approvers decide.
      </P>
      <Table
        caption="Actions on your own ticket"
        columns={['Action', 'When', 'What it does']}
        rows={[
          [
            'Retract',
            'While waiting for approval',
            'Takes the ticket back so you can change it. It counts as a rejection you make yourself: approvals stay for whatever you leave unchanged. A linked ticket that is waiting is retracted with it. A data element ticket waiting for dataset approval has nothing left to retract: retract its dataset ticket instead.',
          ],
          ['Edit', 'Once rejected or retracted', 'Opens the submission to fix it and resubmit. Cancelling the edit changes nothing.'],
          [
            'Archive',
            'Once rejected or retracted',
            'Stops the submission for good. It can’t be edited or resubmitted afterwards, and its linked ticket is archived with it unless that one is already concluded.',
          ],
        ]}
      />
      <P>Retract and Archive ask you to confirm first. A ticket that is waiting has to be retracted before it can be edited, so approvers never decide on something that is changing.</P>
    </Section>

    <Section id="statuses" title={title.statuses}>
      <StatusFlow />
      <Table
        caption="Ticket statuses"
        columns={['Status', 'What it means', 'Who acts next']}
        rows={[
          [<StatusBadge key="w" status="waiting" />, 'Moving through its approval steps', 'The steward, owner or specialist whose turn it is'],
          [
            <StatusBadge key="d" status="waiting" waitingForDataset />,
            'A data element ticket whose data elements are all approved. They become active with their dataset',
            'The specialist, on the dataset ticket. If that one was rejected or retracted, the submitter',
          ],
          [<StatusBadge key="a" status="approved" />, 'Every item is approved. Its items become active in the repository', 'Nobody: it is concluded'],
          [<StatusBadge key="r" status="rejected" />, 'An approver rejected at least one item', 'The submitter: edit and resubmit, or archive'],
          [<StatusBadge key="t" status="retracted" />, 'The submitter took it back', 'The submitter: edit and resubmit, or archive'],
          [<StatusBadge key="x" status="archived" />, 'The submitter stopped it for good', 'Nobody: it is concluded'],
          [<StatusBadge key="c" status="cancelled" />, 'A data element ticket whose new data elements were all removed while editing', 'Nobody: the dataset ticket carries on without it'],
        ]}
      />
      <P>
        In <Ui>Outgoing Submission</Ui>, Rejected and Retracted tickets are the ones that need your action; Waiting for
        dataset approval counts as in progress; Approved, Archived and Cancelled ones are concluded.
      </P>
    </Section>

    <Section id="example" title={title.example}>
      <P>
        The Finance data steward submits the dataset Monthly Receivables Report, owned by Finance. It has seven data
        elements: two picked from the repository, and five new ones. Two of the new ones are owned by Finance, and one
        each by Risk Management, Sales and Operations.
      </P>
      <Steps>
        <Step number={1}>
          Mata creates <Code>DG-DS-12</Code> for the dataset and <Code>DG-DE-31</Code> for the five new data elements, and
          links them.
        </Step>
        <Step number={2}>
          On DG-DS-12 the steward step is approved automatically, because the submitter is the Finance steward. It waits
          for the Finance owner.
        </Step>
        <Step number={3}>
          DG-DE-31 has four branches. The Finance steward step is automatic, so its owner can decide right away. The other
          three branches start with their own stewards.
        </Step>
        <Step number={4}>
          The Sales owner rejects the Sales data element, Sales Region, because it duplicates Sales Territory, which is
          already in the repository. The other branches carry on, and DG-DE-31 shows Rejected.
        </Step>
        <Step number={5}>
          The submitter edits the ticket, deletes the duplicate and adds the existing Sales Territory to the dataset
          instead, then resubmits.
        </Step>
        <Step number={6}>
          Once the remaining three owners have approved, DG-DE-31 reaches the metadata specialists, and DG-DS-12’s specialist
          step opens.
        </Step>
        <Step number={7}>
          One specialist takes both tickets and approves DG-DE-31, which shows Waiting for dataset approval. They then
          approve DG-DS-12: both tickets are approved, and the data elements and the dataset become active together.
        </Step>
      </Steps>
      <SubHeading>Still to come</SubHeading>
      <P>
        Archiving and deleting datasets and data elements, and access requests from the marketplace, will go through
        Approval Management too. Who approves them is still being decided. Who can change the people involved is covered in{' '}
        <DocLink href={topicHref('admin-panel')}>Admin Panel</DocLink>.
      </P>
    </Section>
  </>
);

export default Approvals;
