import { Code, DocLink, P, Section } from '../DocParts';
import { topicHref } from '../topics';

// PRD section 5, with the roles of section 4.

export const sections = [
  { id: 'metadata-terms', title: 'Metadata' },
  { id: 'people-terms', title: 'People and responsibility' },
  { id: 'approval-terms', title: 'Approval and access' },
];
const title = Object.fromEntries(sections.map(({ id, title }) => [id, title]));

const Glossary = ({ terms }) => (
  <dl className="divide-y divide-gray-200 border-y border-gray-200">
    {terms.map(([term, meaning]) => (
      <div key={term} className="grid grid-cols-1 sm:grid-cols-[12rem_1fr] gap-1 sm:gap-6 py-4">
        <dt className="text-base font-semibold text-[#1A1A1A]">{term}</dt>
        <dd className="text-base leading-relaxed text-gray-700">{meaning}</dd>
      </div>
    ))}
  </dl>
);

const KeyTerms = () => (
  <>
    <Section id="metadata-terms" title={title['metadata-terms']}>
      <Glossary
        terms={[
          [
            'Dataset',
            <>
              A collection of data that people use as one thing: a dashboard, table, view or report, such as Daily Transaction
              Log. <DocLink href={topicHref('datasets-and-data-elements')}>More about datasets</DocLink>
            </>,
          ],
          [
            'Data element',
            'One piece of business information with one meaning, such as Customer ID. A data element can belong to several datasets.',
          ],
          ['Metadata', 'Data about data: what it means, where it lives, who owns it and how carefully it must be handled.'],
          ['Business metadata', 'What data means: definitions, owners, confidentiality and rules. It lives in the Metadata Repository.'],
          ['Technical metadata', 'Where data lives: data sources, databases, schemas, tables and columns. It lives in the Data Catalog, and a dataset or data element can carry a short note about it.'],
          [
            'Business name',
            'The name of a dataset or data element, in plain words, such as Monthly Receivables Report. Never with underscores.',
          ],
          [
            'Technical name',
            <>
              The name of a table or column in a database, such as <Code>txn_daily_log.customer_id</Code>. Written in code
              style, and kept in the Data Catalog. A dataset or data element can mention it in its technical metadata.
            </>,
          ],
          ['Alias', 'Another name people know a dataset or data element by. Search finds aliases too.'],
          ['Data domain', 'The business subject area a data element belongs to, such as Customer, Finance or Product.'],
          ['Confidentiality level', 'How carefully data must be handled, from C1 (public) to C4 (restricted). Every dataset and data element has one.'],
          ['PII', 'Personally identifiable information. Marks a data element that describes a person, such as an email address.'],
          ['Glossary link', 'The link from a column in the Data Catalog to the data element it holds.'],
        ]}
      />
    </Section>

    <Section id="people-terms" title={title['people-terms']}>
      <Glossary
        terms={[
          [
            'Division',
            <>
              A unit of the organization, such as Finance. Every dataset and data element is owned by one.{' '}
              <DocLink href={topicHref('ownership')}>More about ownership</DocLink>
            </>,
          ],
          ['Owner division', 'The division responsible for a dataset or data element. Its data steward and data owner approve it.'],
          ['Producer division', 'The division that produces the data. A label only: it plays no part in approvals.'],
          ['Data steward', 'The person who looks after a division’s data day to day. First to approve its submissions.'],
          ['Data owner', 'The head of a division, accountable for its data. Approves after the data steward.'],
          ['Metadata specialist', 'A member of the council that gives the final approval on every submission, across all divisions.'],
          ['Submitter', 'Whoever sends a submission through Add Metadata or Edit Metadata. Not a role of its own.'],
          ['Platform administrator', 'Someone who can open the Admin Panel and change its settings, and add and edit metadata like a data steward.'],
        ]}
      />
    </Section>

    <Section id="approval-terms" title={title['approval-terms']}>
      <Glossary
        terms={[
          [
            'Ticket',
            <>
              An approval request. <Code>DG-DS-12</Code> is a dataset ticket, <Code>DG-DE-31</Code> a data element ticket.{' '}
              <DocLink href={topicHref('approvals')}>More about approval</DocLink>
            </>,
          ],
          ['Branch', 'The part of a ticket one owner division approves: its data steward first, then its data owner.'],
          ['Revision', 'Each time a ticket is resubmitted after a change, it gets a new revision number. Earlier decisions stay in its history.'],
          ['Pending', 'Submitted but not approved yet. Pending items don’t show in search and can’t be picked for another dataset.'],
          ['Active', 'Approved and in the repository, where everyone can find and reuse it.'],
          ['Listing', 'A published dataset in the Data Marketplace, where people can request access to it.'],
        ]}
      />
      <P>
        Can’t find a word here? Search the topics with the box at the top of the topic list.
      </P>
    </Section>
  </>
);

export default KeyTerms;
