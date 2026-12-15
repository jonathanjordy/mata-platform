import { Database, FilePlus2, GitPullRequestArrow, Layers, ShoppingCart, Table2 } from 'lucide-react';
import { Arrow, Box, Diagram } from '../Diagram';
import { CardGrid, Callout, InfoCard, List, P, Section, Table, TopicCard, Ui } from '../DocParts';
import { topicHref } from '../topics';

// PRD sections 1 to 3 and 6, for people using Mata.

export const sections = [
  { id: 'why', title: 'Why Mata exists' },
  { id: 'parts', title: 'The three parts of Mata' },
  { id: 'how-it-fits', title: 'How the parts fit together' },
  { id: 'finding-your-way', title: 'Finding your way around' },
  { id: 'limits', title: 'What Mata doesn’t do' },
  { id: 'next', title: 'Where to go next' },
];
const title = Object.fromEntries(sections.map(({ id, title }) => [id, title]));

const PlatformMap = () => (
  <Diagram
    height={344}
    testId="diagram-platform-map"
    label="Add Metadata sends a submission to Approval Management. Once approved, it joins the Metadata Repository. Approved datasets are listed in the Data Marketplace. The Data Catalog, filled by scanning the organization's databases, links its columns to data elements in the repository. The Admin Panel sets up the divisions, people, roles and lists the rest uses."
    caption="New metadata reaches the repository only through approval. Catalog columns link to the data elements they hold, and approved datasets can be requested in the marketplace. Underneath it all, the Admin Panel sets up who does what."
  >
    <Box x={0} y={16} w={180} h={72} title="Add Metadata" sub="Describe new data" />
    <Box x={230} y={16} w={180} h={72} title="Approval Management" sub="Divisions, then a specialist" />
    <Box x={460} y={16} w={180} h={72} title="Metadata Repository" sub="What data means" tone="ink" />
    <Arrow points={[[180, 52], [230, 52]]} />
    <Arrow points={[[410, 52], [460, 52]]} />

    <Box x={0} y={176} w={180} h={72} title="Source databases" sub="Read-only, never copied" tone="muted" dashed />
    <Box x={230} y={176} w={180} h={72} title="Data Catalog" sub="Where data lives" />
    <Box x={460} y={176} w={180} h={72} title="Data Marketplace" sub="How to get access" />
    <Arrow points={[[180, 212], [230, 212]]} label="scans" labelAt={[205, 200]} labelWidth={44} />
    <Arrow points={[[320, 176], [320, 132], [490, 132], [490, 88]]} both label="glossary links" labelAt={[405, 132]} />
    <Arrow points={[[580, 88], [580, 176]]} label="approved datasets" labelAt={[580, 132]} labelWidth={112} />

    <Box
      x={0}
      y={280}
      w={640}
      h={56}
      title="Admin Panel"
      sub="Sets the divisions, people, roles and lists that everything above relies on"
      tone="muted"
    />
  </Diagram>
);

const WhatIsMata = () => (
  <>
    <Section id="why" title={title.why}>
      <P>
        In any large organization, data is spread over many systems and owned by many divisions. Without a shared inventory, people ask
        around to find the right table, the same term means different things in different divisions, and nobody is sure
        who may approve its use.
      </P>
      <P>
        Mata is an enterprise metadata management platform: it keeps one trusted, searchable record of the organization’s data. Every entry has an owner, and every entry has been
        reviewed before anyone else sees it. So when you find something in Mata, you can rely on what it says.
      </P>
    </Section>

    <Section id="parts" title={title.parts}>
      <CardGrid>
        <InfoCard icon={Layers} title="Metadata Repository">
          What data means: datasets and data elements, with their definitions, owners, confidentiality and business rules.
        </InfoCard>
        <InfoCard icon={Table2} title="Data Catalog">
          Where data lives: the databases, tables and columns that hold it, with profiling, data quality and lineage.
        </InfoCard>
        <InfoCard icon={ShoppingCart} title="Data Marketplace">
          How to get it: browse approved datasets, add them to a cart and send one access request.
        </InfoCard>
      </CardGrid>
      <P>
        Two more parts keep the repository trustworthy: <Ui>Add Metadata</Ui>, where new datasets and data elements are
        described, and <Ui>Approval Management</Ui>, where they are reviewed before they join the repository.
      </P>
    </Section>

    <Section id="how-it-fits" title={title['how-it-fits']}>
      <PlatformMap />
    </Section>

    <Section id="finding-your-way" title={title['finding-your-way']}>
      <P>
        Open the menu with the button at the top left of Mata. Pages are grouped by what you want to do: discover data,
        govern it, or configure the platform.
      </P>
      <Table
        caption="The pages in Mata's menu"
        columns={['Page', 'Group', 'Use it to']}
        rows={[
          ['Metadata Repository', 'Discover', 'Browse, search, sort and filter every approved dataset and data element, and add new metadata'],
          ['Data Catalog', 'Discover', 'Look up tables and columns, their data quality, lineage and a live sample of rows. Currently still a mock-up'],
          ['Data Marketplace', 'Discover', 'Find published datasets and request access to them. Currently still a mock-up'],
          ['Approval Management', 'Govern', 'Follow what you submitted, and decide on what is waiting for you'],
          ['Catalog Management', 'Configure', 'Connect data sources and run scans. Coming later'],
          ['Admin Panel', 'Configure', 'Set up divisions, people, roles and the lists forms offer. For platform administrators'],
          ['Help', 'Bottom of the menu', 'Read these pages. They open in a new tab, so you don’t lose your place'],
        ]}
      />
      <P>
        The search bar on the home page looks through the names, aliases, definitions, owner divisions and domains of
        everything in the repository. Each result shows why it matched, and its eye button opens a quick look without
        leaving the results.
      </P>
    </Section>

    <Section id="limits" title={title.limits}>
      <List>
        <li>
          It doesn’t store or move the organization’s data, only descriptions of it. Sample rows in the Data Catalog are read live
          and never saved.
        </li>
        <li>
          It doesn’t grant database access. It records and approves access requests; the systems that hold the data still
          grant the access.
        </li>
        <li>It isn’t a data quality or ETL tool. It shows quality and lineage information collected elsewhere.</li>
      </List>
      <Callout title="This version is still being built">
        <p>
          The Metadata Repository, Add Metadata, Approval Management and the Admin Panel keep what you change. The Data
          Catalog and the Data Marketplace show sample data, to give an idea of what is planned, and aren’t connected to
          anything real yet.
        </p>
        <p>
          Until sign-in exists, the yellow switcher at the top right of Mata chooses who you are, so you can try every
          role.
        </p>
      </Callout>
    </Section>

    <Section id="next" title={title.next}>
      <CardGrid>
        <TopicCard href={topicHref('datasets-and-data-elements')} icon={Database} title="Datasets and data elements" testId="next-datasets">
          What Mata describes, and how the two fit together.
        </TopicCard>
        <TopicCard href={topicHref('add-metadata')} icon={FilePlus2} title="Adding metadata" testId="next-add-metadata">
          Register a dataset and its data elements in three steps.
        </TopicCard>
        <TopicCard href={topicHref('approvals')} icon={GitPullRequestArrow} title="How approval works" testId="next-approvals">
          Who reviews a submission, in what order, and what happens next.
        </TopicCard>
      </CardGrid>
    </Section>
  </>
);

export default WhatIsMata;
