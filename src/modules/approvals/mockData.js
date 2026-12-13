// Mock data for the Approvals module. Only index.js reads this file.
// The rules these tickets follow are in section 7 of docs/PRD.md.

// The metadata specialist council is set in the Admin module.

// Each division's data steward and data owner, copied onto a ticket when it is submitted.
const keuangan = { division: 'Direktorat Keuangan', steward: 'Budi Santoso', owner: 'Ratna Kusuma' };
const operasional = { division: 'Direktorat Operasional', steward: 'Fitri Handayani', owner: 'Yusuf Hidayat' };
const kredit = { division: 'Divisi Kredit', steward: 'Hendra Gunawan', owner: 'Hana Wijayanti' };
const kartuKredit = { division: 'Divisi Kartu Kredit', steward: 'Dewi Lestari', owner: 'Maya Anggraini' };
const digitalBanking = { division: 'Divisi Digital Banking', steward: 'Hendra Gunawan', owner: 'Linda Halim' };
const riskManagement = { division: 'Divisi Risk Management', steward: 'Eko Prasetyo', owner: 'Bambang Susilo' };
const treasury = { division: 'Divisi Treasury', steward: 'Ani Wijaya', owner: 'Diana Sutanto' };
const wealth = { division: 'Divisi Wealth Management', steward: 'Ani Wijaya', owner: 'Agus Setiawan' };

const approved = (stage, by, at, extra = {}) => ({ stage, decision: 'approved', by, at, ...extra });
const automatic = (by, at) => approved('steward', by, at, { automatic: true });
const rejected = (stage, by, at, reason) => ({ stage, decision: 'rejected', by, at, reason });

/*
 * A ticket's items are what it approves: the dataset, or each new data element. Each item goes through
 * the steward, owner and specialist stages, and keeps the decisions made on it. `datasetElements` (dataset
 * tickets only) lists every data element in the dataset: one from the repository has its `elementId`, a new one
 * points at its item in the linked ticket. A data element item's `elementId` is the submitted data element in the
 * Business Metadata module.
 * `events` are things that happened besides decisions.
 */
export const tickets = [
  // Approved: a dataset and its two new data elements.
  {
    id: 'DG-DS-1',
    kind: 'dataset',
    number: 1,
    type: 'Submission',
    submittedBy: 'Rizky Ramadhan',
    submittedByDivision: 'Direktorat Keuangan',
    submittedAt: '2026-11-03T09:12:00+07:00',
    revision: 1,
    linkedId: 'DG-DE-1',
    specialist: 'Siti Rahayu',
    dataset: { id: 'ds-101', name: 'Daily Transaction Log', division: 'Direktorat Keuangan' },
    datasetElements: [
      { name: 'Account Balance', elementId: 'de-002' },
      { name: 'Transaction Timestamp', elementId: 'de-003' },
      { name: 'Transaction Channel Code', itemId: 'DG-DE-1-1' },
      { name: 'Outstanding Loan Exposure', itemId: 'DG-DE-1-2' },
    ],
    items: [
      {
        id: 'DG-DS-1-1',
        name: 'Daily Transaction Log',
        ...keuangan,
        decisions: [
          approved('steward', 'Budi Santoso', '2026-11-04T10:02:00+07:00'),
          approved('owner', 'Ratna Kusuma', '2026-11-05T14:30:00+07:00'),
          approved('specialist', 'Siti Rahayu', '2026-11-10T11:20:00+07:00'),
        ],
      },
    ],
    events: [{ at: '2026-11-10T11:05:00+07:00', by: 'Siti Rahayu', text: 'took this ticket and DG-DE-1' }],
  },
  {
    id: 'DG-DE-1',
    kind: 'data_element',
    number: 1,
    type: 'Submission',
    submittedBy: 'Rizky Ramadhan',
    submittedByDivision: 'Direktorat Keuangan',
    submittedAt: '2026-11-03T09:12:00+07:00',
    revision: 1,
    linkedId: 'DG-DS-1',
    specialist: 'Siti Rahayu',
    dataset: { id: 'ds-101', name: 'Daily Transaction Log', division: 'Direktorat Keuangan' },
    items: [
      {
        id: 'DG-DE-1-1',
        elementId: 'de-101',
        name: 'Transaction Channel Code',
        ...keuangan,
        decisions: [
          approved('steward', 'Budi Santoso', '2026-11-04T10:02:00+07:00'),
          approved('owner', 'Ratna Kusuma', '2026-11-05T14:30:00+07:00'),
          approved('specialist', 'Siti Rahayu', '2026-11-10T11:15:00+07:00'),
        ],
      },
      {
        id: 'DG-DE-1-2',
        elementId: 'de-102',
        name: 'Outstanding Loan Exposure',
        ...kredit,
        decisions: [
          approved('steward', 'Hendra Gunawan', '2026-11-04T16:45:00+07:00'),
          approved('owner', 'Hana Wijayanti', '2026-11-06T09:10:00+07:00'),
          approved('specialist', 'Siti Rahayu', '2026-11-10T11:15:00+07:00'),
        ],
      },
    ],
    events: [{ at: '2026-11-10T11:05:00+07:00', by: 'Siti Rahayu', text: 'took this ticket and DG-DS-1' }],
  },

  // Approved dataset whose only new data element was a duplicate: it was deleted, which cancelled DG-DE-2.
  {
    id: 'DG-DS-2',
    kind: 'dataset',
    number: 2,
    type: 'Submission',
    submittedBy: 'Hendra Gunawan',
    submittedByDivision: 'Divisi Kredit',
    submittedAt: '2026-11-12T08:40:00+07:00',
    revision: 1,
    linkedId: 'DG-DE-2',
    specialist: 'Ahmad Fauzi',
    dataset: { id: 'ds-102', name: 'Credit Card Spending Summary', division: 'Divisi Kartu Kredit' },
    datasetElements: [{ name: 'Customer ID', elementId: 'de-001' }, { name: 'Product Type', elementId: 'de-008' }],
    items: [
      {
        id: 'DG-DS-2-1',
        name: 'Credit Card Spending Summary',
        ...kartuKredit,
        decisions: [
          approved('steward', 'Dewi Lestari', '2026-11-13T13:00:00+07:00'),
          approved('owner', 'Maya Anggraini', '2026-11-14T15:25:00+07:00'),
          approved('specialist', 'Ahmad Fauzi', '2026-11-18T10:40:00+07:00'),
        ],
      },
    ],
    events: [
      { at: '2026-11-14T09:30:00+07:00', by: 'Hendra Gunawan', text: 'removed Card Product Category from the dataset' },
      { at: '2026-11-18T10:30:00+07:00', by: 'Ahmad Fauzi', text: 'took this ticket' },
    ],
  },
  {
    id: 'DG-DE-2',
    kind: 'data_element',
    number: 2,
    type: 'Submission',
    submittedBy: 'Hendra Gunawan',
    submittedByDivision: 'Divisi Kredit',
    submittedAt: '2026-11-12T08:40:00+07:00',
    revision: 1,
    linkedId: 'DG-DS-2',
    specialist: null,
    cancelledAt: '2026-11-14T09:30:00+07:00',
    dataset: { id: 'ds-102', name: 'Credit Card Spending Summary', division: 'Divisi Kartu Kredit' },
    items: [
      {
        id: 'DG-DE-2-1',
        elementId: 'de-103',
        name: 'Card Product Category',
        ...kartuKredit,
        decisions: [
          rejected(
            'steward',
            'Dewi Lestari',
            '2026-11-13T12:50:00+07:00',
            'This is already in the repository as Product Type. Please use that one.'
          ),
        ],
        deletedAt: '2026-11-14T09:30:00+07:00',
        deletedBy: 'Hendra Gunawan',
      },
    ],
    events: [
      { at: '2026-11-14T09:30:00+07:00', by: 'Hendra Gunawan', text: 'deleted Card Product Category' },
      { at: '2026-11-14T09:30:00+07:00', by: 'GAMMA', text: 'cancelled this ticket, because it has no data elements left' },
    ],
  },

  // Every owner has approved: both tickets are with the metadata specialists, and nobody has taken them yet.
  {
    id: 'DG-DS-3',
    kind: 'dataset',
    number: 3,
    type: 'Submission',
    submittedBy: 'Rizky Ramadhan',
    submittedByDivision: 'Direktorat Keuangan',
    submittedAt: '2026-12-01T10:05:00+07:00',
    revision: 1,
    linkedId: 'DG-DE-3',
    specialist: null,
    dataset: { id: 'ds-103', name: 'Branch Cash Position Report', division: 'Direktorat Keuangan' },
    datasetElements: [
      { name: 'Branch Code', elementId: 'de-005' },
      { name: 'Branch Cash Balance', itemId: 'DG-DE-3-1' },
      { name: 'Interbank Placement Rate', itemId: 'DG-DE-3-2' },
    ],
    items: [
      {
        id: 'DG-DS-3-1',
        name: 'Branch Cash Position Report',
        ...keuangan,
        decisions: [
          approved('steward', 'Budi Santoso', '2026-12-02T09:30:00+07:00'),
          approved('owner', 'Ratna Kusuma', '2026-12-03T11:00:00+07:00'),
        ],
      },
    ],
    events: [],
  },
  {
    id: 'DG-DE-3',
    kind: 'data_element',
    number: 3,
    type: 'Submission',
    submittedBy: 'Rizky Ramadhan',
    submittedByDivision: 'Direktorat Keuangan',
    submittedAt: '2026-12-01T10:05:00+07:00',
    revision: 1,
    linkedId: 'DG-DS-3',
    specialist: null,
    dataset: { id: 'ds-103', name: 'Branch Cash Position Report', division: 'Direktorat Keuangan' },
    items: [
      {
        id: 'DG-DE-3-1',
        elementId: 'de-104',
        name: 'Branch Cash Balance',
        ...keuangan,
        decisions: [
          approved('steward', 'Budi Santoso', '2026-12-02T09:30:00+07:00'),
          approved('owner', 'Ratna Kusuma', '2026-12-03T11:00:00+07:00'),
        ],
      },
      {
        id: 'DG-DE-3-2',
        elementId: 'de-105',
        name: 'Interbank Placement Rate',
        ...treasury,
        decisions: [
          approved('steward', 'Ani Wijaya', '2026-12-02T14:15:00+07:00'),
          approved('owner', 'Diana Sutanto', '2026-12-04T08:50:00+07:00'),
        ],
      },
    ],
    events: [],
  },

  // The worked example in PRD 7.7: four branches, one data element rejected, and the dataset waiting for them.
  {
    id: 'DG-DS-4',
    kind: 'dataset',
    number: 4,
    type: 'Submission',
    submittedBy: 'Hendra Gunawan',
    submittedByDivision: 'Divisi Kredit',
    submittedAt: '2026-12-05T08:20:00+07:00',
    revision: 1,
    linkedId: 'DG-DE-4',
    specialist: null,
    dataset: { id: 'ds-104', name: 'Monthly Credit Risk Report', division: 'Divisi Kredit' },
    datasetElements: [
      { name: 'Credit Score', elementId: 'de-004' },
      { name: 'Loan Amount', elementId: 'de-007' },
      { name: 'Credit Limit Utilization', itemId: 'DG-DE-4-1' },
      { name: 'Days Past Due', itemId: 'DG-DE-4-2' },
      { name: 'Probability of Default', itemId: 'DG-DE-4-3' },
      { name: 'Liquidity Coverage Ratio', itemId: 'DG-DE-4-4' },
      { name: 'Collateral Valuation Date', itemId: 'DG-DE-4-5' },
    ],
    items: [
      {
        id: 'DG-DS-4-1',
        name: 'Monthly Credit Risk Report',
        ...kredit,
        decisions: [
          automatic('Hendra Gunawan', '2026-12-05T08:20:00+07:00'),
          approved('owner', 'Hana Wijayanti', '2026-12-06T10:10:00+07:00'),
        ],
      },
    ],
    events: [],
  },
  {
    id: 'DG-DE-4',
    kind: 'data_element',
    number: 4,
    type: 'Submission',
    submittedBy: 'Hendra Gunawan',
    submittedByDivision: 'Divisi Kredit',
    submittedAt: '2026-12-05T08:20:00+07:00',
    revision: 1,
    linkedId: 'DG-DS-4',
    specialist: null,
    dataset: { id: 'ds-104', name: 'Monthly Credit Risk Report', division: 'Divisi Kredit' },
    items: [
      {
        id: 'DG-DE-4-1',
        elementId: 'de-106',
        name: 'Credit Limit Utilization',
        ...kredit,
        decisions: [
          automatic('Hendra Gunawan', '2026-12-05T08:20:00+07:00'),
          approved('owner', 'Hana Wijayanti', '2026-12-06T10:10:00+07:00'),
        ],
      },
      {
        id: 'DG-DE-4-2',
        elementId: 'de-107',
        name: 'Days Past Due',
        ...kredit,
        decisions: [
          automatic('Hendra Gunawan', '2026-12-05T08:20:00+07:00'),
          approved('owner', 'Hana Wijayanti', '2026-12-06T10:10:00+07:00'),
        ],
      },
      {
        id: 'DG-DE-4-3',
        elementId: 'de-108',
        name: 'Probability of Default',
        ...riskManagement,
        decisions: [approved('steward', 'Eko Prasetyo', '2026-12-08T13:40:00+07:00')],
      },
      {
        id: 'DG-DE-4-4',
        elementId: 'de-109',
        name: 'Liquidity Coverage Ratio',
        ...treasury,
        decisions: [
          approved('steward', 'Ani Wijaya', '2026-12-08T09:05:00+07:00'),
          rejected(
            'owner',
            'Diana Sutanto',
            '2026-12-09T16:20:00+07:00',
            'Treasury already publishes this ratio in Laporan Likuiditas Harian. Reuse that data element instead of creating a new one.'
          ),
        ],
      },
      {
        id: 'DG-DE-4-5',
        elementId: 'de-110',
        name: 'Collateral Valuation Date',
        ...operasional,
        decisions: [],
      },
    ],
    events: [],
  },

  // Only data elements from the repository, so there is no data element ticket.
  {
    id: 'DG-DS-5',
    kind: 'dataset',
    number: 5,
    type: 'Submission',
    submittedBy: 'Hendra Gunawan',
    submittedByDivision: 'Divisi Digital Banking',
    submittedAt: '2026-12-10T15:00:00+07:00',
    revision: 1,
    linkedId: null,
    specialist: null,
    dataset: { id: 'ds-105', name: 'Mobile Banking Daily Active Users', division: 'Divisi Digital Banking' },
    datasetElements: [{ name: 'Customer ID', elementId: 'de-001' }, { name: 'Mobile Number', elementId: 'de-012' }],
    items: [
      {
        id: 'DG-DS-5-1',
        name: 'Mobile Banking Daily Active Users',
        ...digitalBanking,
        decisions: [automatic('Hendra Gunawan', '2026-12-10T15:00:00+07:00')],
      },
    ],
    events: [],
  },

  // Just submitted by someone who isn't a steward: every branch starts with its steward.
  {
    id: 'DG-DS-6',
    kind: 'dataset',
    number: 6,
    type: 'Submission',
    submittedBy: 'Putri Amelia',
    submittedByDivision: 'Divisi Wealth Management',
    submittedAt: '2026-12-11T11:30:00+07:00',
    revision: 1,
    linkedId: 'DG-DE-5',
    specialist: null,
    dataset: { id: 'ds-106', name: 'Wealth Customer Portfolio', division: 'Divisi Wealth Management' },
    datasetElements: [
      { name: 'Monthly Income', elementId: 'de-010' },
      { name: 'Portfolio Risk Profile', itemId: 'DG-DE-5-1' },
      { name: 'Secured Loan Balance', itemId: 'DG-DE-5-2' },
    ],
    items: [{ id: 'DG-DS-6-1', name: 'Wealth Customer Portfolio', ...wealth, decisions: [] }],
    events: [],
  },
  {
    id: 'DG-DE-5',
    kind: 'data_element',
    number: 5,
    type: 'Submission',
    submittedBy: 'Putri Amelia',
    submittedByDivision: 'Divisi Wealth Management',
    submittedAt: '2026-12-11T11:30:00+07:00',
    revision: 1,
    linkedId: 'DG-DS-6',
    specialist: null,
    dataset: { id: 'ds-106', name: 'Wealth Customer Portfolio', division: 'Divisi Wealth Management' },
    items: [
      { id: 'DG-DE-5-1', elementId: 'de-111', name: 'Portfolio Risk Profile', ...wealth, decisions: [] },
      { id: 'DG-DE-5-2', elementId: 'de-112', name: 'Secured Loan Balance', ...kredit, decisions: [] },
    ],
    events: [],
  },
  {
    id: 'DG-DS-7',
    kind: 'dataset',
    number: 7,
    type: 'Submission',
    submittedBy: 'Hendra Gunawan',
    submittedByDivision: 'Divisi Kredit',
    submittedAt: '2026-12-12T11:25:37+07:00',
    revision: 1,
    linkedId: null,
    specialist: null,
    dataset: { id: 'ds-107', name: 'Loan Collection Daily Summary', division: 'Divisi Kredit' },
    datasetElements: [{ name: 'Loan Amount', elementId: 'de-007' }],
    items: [
      {
        id: 'DG-DS-7-1',
        name: 'Loan Collection Daily Summary',
        ...kredit,
        decisions: [
          { stage: 'steward', decision: 'approved', by: 'Hendra Gunawan', at: '2026-12-12T11:25:37+07:00', automatic: true },
        ],
      },
    ],
    events: [],
  },
];
