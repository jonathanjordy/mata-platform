import { ArrowRight, Ticket } from 'lucide-react';
import NewElementTag from '@/components/NewElementTag';
import { Callout, Code, DocLink, List, P, Section, Step, Steps, SubHeading, Ui } from '../DocParts';
import { topicHref } from '../topics';

// PRD section 6.3, and AP-1 to AP-4 for what submitting creates.

export const sections = [
  { id: 'before', title: 'Before you start' },
  { id: 'open', title: 'Open the form' },
  { id: 'steps', title: 'The three steps' },
  { id: 'rules', title: 'Rules the form checks' },
  { id: 'drafts', title: 'Saving a draft' },
  { id: 'after', title: 'After you submit' },
];
const title = Object.fromEntries(sections.map(({ id, title }) => [id, title]));

const STEPS = [
  { number: 1, name: 'Dataset Information', what: 'Name and describe the dataset, and choose its owner division.' },
  { number: 2, name: 'Data Element Information', what: 'Add the data elements it contains: pick existing ones or create new ones.' },
  { number: 3, name: 'Approval Information', what: 'Check who will approve and everything you entered, then submit.' },
];

/** The three steps of the form, as a row of cards that ends in the tickets submitting creates. */
const StepOverview = () => (
  <figure className="py-2" data-testid="diagram-add-metadata-steps">
    <ol className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-3">
      {STEPS.map(({ number, name, what }, index) => (
        <li key={number} className="contents">
          <div className="p-5 rounded-lg border border-gray-200 bg-white">
            <span
              className="flex items-center justify-center w-8 h-8 rounded-full bg-[#1A1A1A] text-sm font-semibold text-white"
              aria-hidden="true"
            >
              {number}
            </span>
            <p className="mt-4 text-sm font-semibold text-[#1A1A1A]">
              <span className="sr-only">Step {number}: </span>
              {name}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-gray-600">{what}</p>
          </div>
          {index < STEPS.length - 1 && (
            <span className="hidden md:flex items-center" aria-hidden="true">
              <ArrowRight className="w-5 h-5 text-gray-500" />
            </span>
          )}
        </li>
      ))}
    </ol>
    <div className="mt-3 flex items-center gap-4 p-5 rounded-lg border border-gray-200 bg-gray-50">
      <Ticket className="w-5 h-5 shrink-0 text-gray-500" aria-hidden="true" />
      <p className="text-sm leading-relaxed text-gray-700">
        <span className="font-semibold text-[#1A1A1A]">Submit</span> creates a dataset ticket, and a data element ticket if
        you created new data elements. Both go to Approval Management.
      </p>
    </div>
    <figcaption className="mt-3 text-sm leading-relaxed text-gray-600">
      The form moves one step at a time. Finished steps can be opened again from the row of numbered circles at the top.
    </figcaption>
  </figure>
);

const AddMetadata = () => (
  <>
    <Section id="before" title={title.before}>
      <List>
        <li>
          Only data stewards, data owners, metadata specialists and platform administrators can add metadata. Anyone else
          sees Add Metadata locked; ask your division’s data steward.
        </li>
        <li>
          Mata needs at least one division to own the data and one data domain. On a new Mata there are none yet, so Add
          Metadata says what is missing instead of opening the form. A platform administrator adds them in the Admin Panel.
        </li>
        <li>
          Search Mata for the dataset and its data elements first. Reuse data elements that already exist instead of
          creating copies.
        </li>
        <li>
          Know the owner division of the dataset and of each new data element (see{' '}
          <DocLink href={topicHref('ownership')}>Ownership</DocLink>).
        </li>
        <li>Have the definitions ready: one or two sentences that someone in another division would understand.</li>
      </List>
    </Section>

    <Section id="open" title={title.open}>
      <Steps>
        <Step number={1}>
          Open <Ui>Metadata Repository</Ui> from the menu.
        </Step>
        <Step number={2}>
          Choose <Ui>Configure Metadata</Ui> at the top of the page.
        </Step>
        <Step number={3}>
          Choose <Ui>Add Metadata</Ui>.
        </Step>
      </Steps>
      <P>
        When a search finds nothing, its results page offers Add Metadata too.
      </P>
    </Section>

    <Section id="steps" title={title.steps}>
      <StepOverview />

      <SubHeading>1. Dataset Information</SubHeading>
      <P>
        Fill in <Ui>Dataset Title</Ui>, <Ui>Dataset Type</Ui>, <Ui>Data Owner</Ui> (the owner division),{' '}
        <Ui>Confidentiality Level</Ui>, <Ui>Dataset Definition</Ui> and any <Ui>Dataset Aliases</Ui>. You can also note
        where the data is stored, in <Ui>Technical Metadata Information</Ui>. Required fields have a red asterisk. What each
        field means is in <DocLink href={topicHref('datasets-and-data-elements') + '#dataset-fields'}>What a dataset records</DocLink>.
      </P>

      <SubHeading>2. Data Element Information</SubHeading>
      <P>
        Choose <Ui>Add Data Element</Ui>. A panel opens from the right with two choices:
      </P>
      <List>
        <li>
          <Ui>Pick Existing</Ui>: search the repository and add approved data elements. They need no new approval.
        </li>
        <li>
          <Ui>Create New</Ui>: fill in a new data element, grouped as Data Element Info, Business Context, Data Format,
          Business Rules, and Privacy and Retention. Technical Metadata and Operational Metadata, at the end, are optional.
          See{' '}
          <DocLink href={topicHref('datasets-and-data-elements') + '#element-fields'}>What a data element records</DocLink>.
        </li>
      </List>
      <P>
        New data elements carry a <NewElementTag /> tag in the list. Use the eye button to look at one, or the trash button to remove it from the dataset.
      </P>

      <SubHeading>3. Approval Information</SubHeading>
      <P>
        This step shows who will approve: the division that owns the dataset, and each division that owns one of your new
        data elements, each with its data steward and data owner. A division without one says No data steward or No
        data owner, and how its approval goes instead. Below that is everything you entered; to change
        something, go back to its step. When it all looks right, choose <Ui>Submit</Ui>.
      </P>
    </Section>

    <Section id="rules" title={title.rules}>
      <List>
        <li>A dataset needs at least one data element, new or existing.</li>
        <li>A data element can’t be submitted on its own. It always comes with a dataset.</li>
        <li>Only approved data elements can be picked. Ones still waiting for approval don’t show.</li>
        <li>
          Each data element needs its own name. A new one can’t use a name already in the repository, or the name of
          another new one in the same form; capitals and extra spaces don’t make it different. Pick the existing one
          instead.
        </li>
        <li>
          If something is missing when you continue, the form says what to fix next to the field and takes you to the first
          one.
        </li>
      </List>
    </Section>

    <Section id="drafts" title={title.drafts}>
      <P>
        If you leave the form before submitting, Mata offers to save what you entered as a draft. Next time, choose{' '}
        <Ui>Load Draft</Ui> to carry on where you stopped.
      </P>
      <P>
        A draft is checked again when you open it. Anything no longer offered, such as a hidden division, goes back to
        “Select …” for you to choose again. A data element picked from the repository that has since gone is struck
        through and marked No longer available: remove it to continue. Who approves is looked up again, so it is always
        the division’s current data steward and data owner.
      </P>
      <Callout title="Your drafts">
        <p>
          Drafts are saved in Mata, so you find them on any computer, and sending a draft for approval removes it. Only
          you see your drafts.
        </p>
      </Callout>
    </Section>

    <Section id="after" title={title.after}>
      <P>Mata creates the approval tickets and shows their IDs:</P>
      <List>
        <li>
          A <strong className="font-semibold text-[#1A1A1A]">dataset ticket</strong>, such as <Code>DG-DS-12</Code>, every
          time.
        </li>
        <li>
          A <strong className="font-semibold text-[#1A1A1A]">data element ticket</strong>, such as <Code>DG-DE-31</Code>, when
          you created new data elements. One ticket covers all of them.
        </li>
      </List>
      <P>
        Follow both in <Ui>Approval Management → Outgoing Submission</Ui>. Until they are approved, the new dataset and data
        elements are pending: they don’t show in search, and nobody can pick them for another dataset. Once approved,
        they appear in the Metadata Repository with everything you filled in.
      </P>
      <P>
        Need to change something after submitting? Retract the ticket, edit it and resubmit, as{' '}
        <DocLink href={topicHref('approvals') + '#rejection'}>How approval works</DocLink> explains.
      </P>
    </Section>
  </>
);

export default AddMetadata;
