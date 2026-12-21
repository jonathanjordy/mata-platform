import { Box, Diagram, Line, Text } from '../Diagram';
import { Callout, Code, ConfidentialityBadge, DocLink, List, P, Section, SubHeading, Table, Ui } from '../DocParts';
import { topicHref } from '../topics';

// PRD sections 5, 6.2 and 6.3. The lists (dataset types, data types, domains, confidentiality levels) come from the
// Admin Panel, so this page names the values people can pick today.

export const sections = [
  { id: 'datasets', title: 'Datasets' },
  { id: 'data-elements', title: 'Data elements' },
  { id: 'relationships', title: 'How they relate' },
  { id: 'dataset-fields', title: 'What a dataset records' },
  { id: 'element-fields', title: 'What a data element records' },
  { id: 'confidentiality', title: 'Confidentiality and personal data' },
  { id: 'naming', title: 'Naming' },
  { id: 'lifecycle', title: 'From submitted to archived' },
];
const title = Object.fromEntries(sections.map(({ id, title }) => [id, title]));

/** "A, B, C or D", from the values people can pick. */
const oneOf = (values = []) => {
  const names = values.filter((value) => !value.hidden).map((value) => value.name);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names.at(-1)}` : (names[0] ?? '');
};

const RelationshipDiagram = () => (
  <Diagram
    height={322}
    testId="diagram-relationships"
    label="Two datasets and three data elements. Monthly Receivables Report contains Customer Risk Rating, Days Past Due and Invoice Amount. Daily Collections Summary contains Days Past Due and Invoice Amount, so those two data elements are shared. Days Past Due and Invoice Amount are linked to the catalog columns invoice.dpd and invoice.amount."
    caption="A dataset contains several data elements, and a data element can be reused by several datasets. Each data element is linked to the catalog columns that hold it. Every dataset and data element has its own owner division."
  >
    <Text x={0} y={16}>Datasets</Text>
    <Text x={270} y={16}>Data elements</Text>
    <Text x={500} y={16}>Catalog columns</Text>

    <Line points={[[214, 86], [270, 68]]} />
    <Line points={[[214, 86], [270, 158]]} />
    <Line points={[[214, 86], [270, 248]]} />
    <Line points={[[214, 234], [270, 158]]} />
    <Line points={[[214, 234], [270, 248]]} />
    <Line points={[[460, 158], [500, 158]]} dashed />
    <Line points={[[460, 248], [500, 248]]} dashed />

    <Box x={0} y={48} w={214} h={76} title={['Monthly', 'Receivables Report']} sub="Report · Finance" tone="dataset" />
    <Box x={0} y={196} w={214} h={76} title={['Daily Collections', 'Summary']} sub="Report · Finance" tone="dataset" />

    <Box x={270} y={40} w={190} title="Customer Risk Rating" sub="Risk Management" tone="element" />
    <Box x={270} y={130} w={190} title="Days Past Due" sub="Finance" tone="element" />
    <Box x={270} y={220} w={190} title="Invoice Amount" sub="Finance" tone="element" />

    <Box x={500} y={138} w={140} h={40} title="invoice.dpd" tone="muted" mono />
    <Box x={500} y={228} w={140} h={40} title="invoice.amount" tone="muted" mono />

    <Line points={[[0, 306], [28, 306]]} />
    <Text x={36} y={310} weight={500} color="#4B5563">Contains</Text>
    <Line points={[[124, 306], [152, 306]]} dashed />
    <Text x={160} y={310} weight={500} color="#4B5563">Glossary link</Text>
  </Diagram>
);

const DatasetsAndElements = ({ lists }) => {
  const confidentialityLevels = lists.confidentialityLevels.filter((level) => !level.hidden);
  return (
    <>
      <Section id="datasets" title={title.datasets}>
        <P>
          A dataset is a collection of data that people use as one thing: a dashboard, a table, a view or a report. Monthly
          Receivables Report and Daily Transaction Log are datasets. Its page shows what it is, who owns it and the data
          elements it contains.
        </P>
      </Section>

      <Section id="data-elements" title={title['data-elements']}>
        <P>
          A data element is one piece of business information with one meaning, such as Customer ID or Days Past Due. Its
          definition says exactly what it means, so everyone who uses it means the same thing. Its page also shows its
          format, business rules, how long it is kept, and every dataset that uses it.
        </P>
      </Section>

      <Section id="relationships" title={title.relationships}>
        <RelationshipDiagram />
        <List>
          <li>A dataset contains one or more data elements. It can’t exist without at least one.</li>
          <li>
            A data element can belong to many datasets. Days Past Due is defined once and reused by every dataset that has
            it, so its meaning is the same everywhere.
          </li>
          <li>
            Each dataset and each data element has its own owner division. A Finance report can contain a data
            element owned by Risk Management, and each is approved by its own division.
          </li>
          <li>
            A data element is linked to the catalog columns that hold it, through glossary links. That is how you trace a
            business term to the table where it is stored.
          </li>
          <li>A data element is only ever created together with a dataset, never on its own.</li>
        </List>
        <Callout tone="tip" title="Search before you create">
          <p>
            Before adding a new data element, search Mata for it. If it already exists, add the existing one to your
            dataset instead of creating a copy with a slightly different name.
          </p>
        </Callout>
      </Section>

      <Section id="dataset-fields" title={title['dataset-fields']}>
        <Table
          caption="The fields of a dataset"
          columns={['Field', 'What it means', 'Example']}
          rows={[
            ['Dataset Title', 'Its business name, in plain words', 'Monthly Receivables Report'],
            ['Dataset Definition', 'What the dataset is and what it is for, so someone from another division understands it', 'Monthly view of unpaid customer invoices: amounts outstanding, days overdue and each customer’s risk rating'],
            ['Dataset Type', `What kind of thing it is: ${oneOf(lists.datasetTypes)}`, 'Report'],
            ['Dataset Aliases', 'Other names people know it by', 'AR Monthly, Receivables Report'],
            [
              'Data Owner',
              <>
                The owner division, responsible for it (see <DocLink href={topicHref('ownership')}>Ownership</DocLink>)
              </>,
              'Finance',
            ],
            ['Confidentiality Level', 'How carefully it must be handled, from C1 to C4', <ConfidentialityBadge key="c3" level="C3" />],
            ['Data elements', 'The data elements it contains, new or reused', 'Days Past Due, Invoice Amount'],
            ['Technical Metadata Information', 'Where the data is stored, in your own words. Optional', <Code key="technical">finance_dwh.reporting.ar_monthly</Code>],
          ]}
        />
        <P>
          The governance panel on a dataset’s page adds who stewards and owns it, who gave the final approval, and who
          submitted it and when. All of it comes from the approval ticket, and <Ui>Last Updated</Ui> is the day the
          ticket was approved.
        </P>
      </Section>

      <Section id="element-fields" title={title['element-fields']}>
        <P>
          A data element’s fields are grouped the same way on its page and in the form that creates it. The examples
          describe Days Past Due.
        </P>

        <SubHeading>Data Element Info</SubHeading>
        <Table
          caption="Data element: identity"
          columns={['Field', 'What it means', 'Example']}
          rows={[
            ['Name', 'Its business name, in plain words', 'Days Past Due'],
            ['Definition', 'Exactly what it means, in one or two sentences', 'The number of days an invoice is overdue'],
            ['Aliases', 'Other names people use for it', 'DPD, Days Overdue'],
          ]}
        />

        <SubHeading>Business Context</SubHeading>
        <Table
          caption="Data element: business context"
          columns={['Field', 'What it means', 'Example']}
          rows={[
            ['Data Domain', `The business subject area: ${oneOf(lists.dataDomains)}`, 'Finance'],
            ['Data Owner', 'The owner division, responsible for it and approving it', 'Finance'],
            ['Data Producer', 'The division that produces the data. A label only', 'Billing'],
          ]}
        />

        <SubHeading>Data Format</SubHeading>
        <Table
          caption="Data element: data format"
          columns={['Field', 'What it means', 'Example']}
          rows={[
            ['Data Type', `What kind of value it holds: ${oneOf(lists.dataTypes)}`, 'Integer'],
            ['Length', 'How long a value can be', '4'],
            ['Example', 'A typical value', <Code key="example">45</Code>],
          ]}
        />

        <SubHeading>Business Rules</SubHeading>
        <Table
          caption="Data element: business rules"
          columns={['Field', 'What it means', 'Example']}
          rows={[
            ['Business Logic', 'How the value comes about, in words', 'Counted from the invoice’s due date until it is paid in full'],
            ['Formulation', 'The calculation, if there is one', <Code key="formula">today − oldest unpaid due date</Code>],
          ]}
        />

        <SubHeading>Privacy and Retention</SubHeading>
        <Table
          caption="Data element: privacy and retention"
          columns={['Field', 'What it means', 'Example']}
          rows={[
            ['Is PII', 'Whether it is personal information about someone', 'No'],
            ['Confidentiality Level', 'How carefully it must be handled', <ConfidentialityBadge key="c3" level="C3" />],
            ['Data Retention', 'How long it is kept, and why', '7 years, for audits and tax reporting'],
          ]}
        />

        <SubHeading>Technical Metadata (optional)</SubHeading>
        <Table
          caption="Data element: technical metadata"
          columns={['Field', 'What it means', 'Example']}
          rows={[
            ['Technical Metadata Information', 'Where the data is stored, in your own words: system, database, schema, table and column', <Code key="technical">billing.invoice.dpd</Code>],
          ]}
        />

        <SubHeading>Operational Metadata (optional)</SubHeading>
        <Table
          caption="Data element: operational metadata"
          columns={['Field', 'What it means', 'Example']}
          rows={[
            ['Backup Criteria', 'How often it is backed up', 'Daily incremental, weekly full'],
            ['Restore Criteria', 'How quickly it must be restored after a failure', 'Within 4 hours'],
            ['Logs Criteria', 'What changes are logged', 'Every change, with who made it and when'],
            ['SLA Rules', 'When it must be up to date', 'Ready by 06:00 every business day'],
          ]}
        />
      </Section>

      <Section id="confidentiality" title={title.confidentiality}>
        <P>
          Every dataset and data element has a confidentiality level, shown as a colored badge wherever it appears. Pick the
          level that matches the most sensitive data it holds.
        </P>
        <Table
          caption="Confidentiality levels"
          columns={['Level', 'Name', 'When to use it']}
          rows={confidentialityLevels.map((level) => [
            <ConfidentialityBadge key={level.id} level={level.name} />,
            level.label,
            level.description,
          ])}
        />
        <P>
          <strong className="font-semibold text-[#1A1A1A]">Is PII</strong> marks a data element as personal information,
          such as Email Address or Mobile Number. Search results and data element pages show it, so people know to handle
          the data with care.
        </P>
      </Section>

      <Section id="naming" title={title.naming}>
        <List>
          <li>
            Datasets and data elements have business names in plain words, such as Monthly Receivables Report. Don’t use
            underscores or abbreviations only your team knows.
          </li>
          <li>
            Technical names of tables and columns, such as <Code>invoice.dpd</Code>, belong to the Data Catalog, where they
            are shown in code style. In a dataset or data element, write them only in Technical Metadata Information.
          </li>
          <li>Put other names people use, including abbreviations, in Aliases, so search finds them.</li>
          <li>
            No two data elements share a name, whatever the capitals or spaces. That includes archived ones, which you can’t
            find: if a form says a name belongs to an archived data element, ask a platform administrator to unarchive it,
            or choose another name.
          </li>
        </List>
      </Section>

      <Section id="lifecycle" title={title.lifecycle}>
        <P>
          New datasets and data elements arrive through <DocLink href={topicHref('add-metadata')}>Add Metadata</DocLink> and
          stay pending while they are reviewed. A pending item doesn’t show in search or the repository, and can’t be picked
          for another dataset. Once its approval ticket is approved, it becomes active and everyone can find and reuse it.
          See <DocLink href={topicHref('approvals')}>How approval works</DocLink>.
        </P>
        <P>
          A platform administrator can archive an active item when it is no longer used. It then leaves search, the
          repository and every form, but its own page still opens, marked as archived, and a dataset that lists an archived
          data element keeps it, marked too. An archived item can be brought back, or deleted for good. See{' '}
          <DocLink href={`${topicHref('admin-panel')}#archive-metadata`}>Archive metadata</DocLink>.
        </P>
      </Section>
    </>
  );
};

export default DatasetsAndElements;
