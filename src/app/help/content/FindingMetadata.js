import { Area, Arrow, Box, Diagram, Label, Text } from '../Diagram';
import { Callout, DocLink, List, P, Section, Table, Ui } from '../DocParts';
import { topicHref } from '../topics';

// PRD 6.2: the Metadata Repository's two lists, and how to search, sort and filter them
// (src/modules/business-metadata/views/MetadataRepository.js).

export const sections = [
  { id: 'two-lists', title: 'Two lists' },
  { id: 'search', title: 'Search a list' },
  { id: 'sort', title: 'Sort' },
  { id: 'filter', title: 'Filter' },
  { id: 'combining', title: 'How filters combine' },
  { id: 'sharing', title: 'Share what you see' },
  { id: 'pages', title: 'Pages' },
];
const title = Object.fromEntries(sections.map(({ id, title }) => [id, title]));

const CombineDiagram = () => (
  <Diagram
    height={206}
    testId="diagram-filters-combine"
    label="Two filters. In Data Owner, Divisi Treasury or Direktorat Keuangan are picked. In Confidentiality, C3 is picked. The list shows datasets owned by either division and rated C3."
    caption="Picking more values in one filter widens the list: an item with any of them is shown. Each further filter narrows it: an item must also match that one."
  >
    <Area x={0} y={20} w={228} h={176} title="Data Owner" />
    <Box x={18} y={54} w={192} h={44} title="Divisi Treasury" />
    <Label x={114} y={114} text="or" background="#F9FAFB" />
    <Box x={18} y={130} w={192} h={44} title="Direktorat Keuangan" />

    <Text x={260} y={113} anchor="middle" size={13}>and</Text>

    <Area x={292} y={20} w={148} h={176} title="Confidentiality" />
    <Box x={316} y={92} w={100} h={44} title="C3" />

    <Arrow points={[[440, 108], [480, 108]]} />
    <Box x={480} y={72} w={160} h={72} tone="ink" title="Shown" sub="either owner, and C3" />
  </Diagram>
);

const FindingMetadata = () => (
  <>
    <Section id="two-lists" title={title['two-lists']}>
      <P>
        The <Ui>Metadata Repository</Ui>, under Discover in the menu, lists everything in the repository as two tables. The tabs
        at the top switch between them: <Ui>Datasets</Ui> and <Ui>Data Elements</Ui>.
      </P>
      <Table
        caption="The columns of each list"
        columns={['List', 'Columns']}
        rows={[
          ['Datasets', 'Dataset Name, Definition, Type, Data Owner, Confidentiality, Last Updated'],
          ['Data Elements', 'Data Element Name, Definition, Data Type, Data Domain, Data Owner, Confidentiality, Last Updated'],
        ]}
      />
      <List>
        <li>Click a row to open that dataset or data element.</li>
        <li>A long definition is cut short. Click it to read all of it without leaving the list.</li>
        <li>
          The line above the table says how many are shown, such as <Ui>12 datasets</Ui>, or <Ui>3 of 12 datasets</Ui> once a
          search or filter leaves some out.
        </li>
      </List>
      <P>
        What each column means is explained in <DocLink href={topicHref('datasets-and-data-elements')}>Datasets and data elements</DocLink>.
      </P>
    </Section>

    <Section id="search" title={title.search}>
      <P>
        The search box above the table narrows the open list as you type. It looks through each item’s name, definition and
        data owner. Any part of a word will do, and upper or lower case doesn’t matter.
      </P>
      <Callout title="Looking for something by an alias or a domain?">
        <p>
          Use the search bar on the home page instead. It looks through both lists at once, including aliases and domains,
          and shows why each result matched. See <DocLink href={`${topicHref('what-is-gamma')}#finding-your-way`}>Finding your way around</DocLink>.
        </p>
      </Callout>
    </Section>

    <Section id="sort" title={title.sort}>
      <P>
        The <Ui>Sort</Ui> button, next to the page size, names the order in use. Click it and pick another; the menu closes
        and the list reorders.
      </P>
      <Table
        caption="The orders the Sort menu offers"
        columns={['Order', 'Shows first']}
        rows={[
          ['Name, A to Z', 'Names from A. This is the order a list starts in'],
          ['Name, Z to A', 'Names from Z'],
          ['Last updated, newest first', 'What changed most recently'],
          ['Last updated, oldest first', 'What hasn’t changed for the longest time'],
        ]}
      />
      <List>
        <li>Items updated on the same day stay in name order, A to Z.</li>
        <li>The sort applies to both lists, so it stays when you switch between Datasets and Data Elements.</li>
      </List>
    </Section>

    <Section id="filter" title={title.filter}>
      <P>
        The <Ui>Filters</Ui> button shows a row of dropdowns under the search box, one for each column with a fixed set of
        values. Click it again to hide the row; the filters you picked still apply.
      </P>
      <Table
        caption="The filters each list offers"
        columns={['List', 'Filters']}
        rows={[
          ['Datasets', 'Type, Data Owner, Confidentiality'],
          ['Data Elements', 'Data Type, Data Domain, Data Owner, Confidentiality'],
        ]}
      />
      <P>Each dropdown is a list of checkboxes:</P>
      <List>
        <li>
          It offers every value found in the list, such as each division that owns something in it.
        </li>
        <li>
          The number beside a value is how many items you’d see if you picked it, given your search and the other filters. A
          value with 0 is still listed, so you can see that nothing matches it.
        </li>
        <li>
          You can pick several values. Once something is picked, the dropdown’s button is highlighted and says what, such as{' '}
          <Ui>Confidentiality: C3</Ui> or <Ui>Data Owner: 2 picked</Ui>.
        </li>
        <li>
          <Ui>Any data owner</Ui> (or any type, domain and so on) at the bottom of a dropdown clears that one filter.{' '}
          <Ui>Clear filters</Ui>, at the end of the row, clears them all.
        </li>
      </List>
      <P>
        The <Ui>Filters</Ui> button counts the values picked, such as <Ui>Filters (3)</Ui>, so you can tell the list is filtered
        even with the row hidden. If nothing is left, the table says so and offers <Ui>Clear filters</Ui>.
      </P>
      <Callout title="Each list has its own filters">
        <p>
          Datasets and data elements have different columns, so switching between the two lists clears the filters. The
          sort stays.
        </p>
      </Callout>
    </Section>

    <Section id="combining" title={title.combining}>
      <P>
        Values picked in the same filter are alternatives: an item with any of them is shown. Different filters must all
        hold. The search box counts as one more condition.
      </P>
      <CombineDiagram />
    </Section>

    <Section id="sharing" title={title.sharing}>
      <P>
        The list you’re looking at, its sort and its filters are part of the page’s address. Copy the address to send
        someone the same view: when they open it, the list is sorted and filtered the same way, with the filter row already
        open. After opening an item, the browser’s back button brings you back to the list as you left it.
      </P>
      <P>The search text and the page you’re on aren’t part of the address, so whoever opens it starts at page 1 with an empty search box.</P>
    </Section>

    <Section id="pages" title={title.pages}>
      <P>
        A list shows 8 items a page. The <Ui>8 per page</Ui> button, beside Sort, changes that to 16, 24 or 50. The page numbers under the table
        move between pages.
      </P>
      <P>Changing the search, the sort, a filter or the page size goes back to page 1, so you always see the start of the new list.</P>
    </Section>
  </>
);

export default FindingMetadata;
