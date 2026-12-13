// Mock data for the Admin module. Only index.js reads this file.
// Divisions name their data steward and data owner by person id, as the database will (ERD Shared lists).

const person = (id, name, division, roles = {}) => ({
  id,
  name,
  division,
  active: true,
  isMetadataSpecialist: false,
  isCatalogAdministrator: false,
  isPlatformAdministrator: false,
  ...roles,
});

export const people = [
  // Data stewards and data owners
  person('p-01', 'Budi Santoso', 'div-01'),
  person('p-02', 'Ratna Kusuma', 'div-01'),
  person('p-03', 'Fitri Handayani', 'div-02'),
  person('p-04', 'Yusuf Hidayat', 'div-02'),
  person('p-05', 'Kartika Sari', 'div-04'),
  person('p-06', 'Teguh Santosa', 'div-04'),
  person('p-07', 'Joko Widodo', 'div-06'),
  person('p-08', 'Surya Wibowo', 'div-06'),
  person('p-09', 'Ani Wijaya', 'div-09'),
  person('p-10', 'Dian Safitri', 'div-09'),
  person('p-11', 'Indah Permata', 'div-10'),
  person('p-12', 'Nadia Putri', 'div-10'),
  person('p-13', 'Hendra Gunawan', 'div-18'),
  person('p-14', 'Linda Halim', 'div-13'),
  person('p-15', 'Dewi Lestari', 'div-17'),
  person('p-16', 'Reza Firmansyah', 'div-15'),
  person('p-17', 'Maya Anggraini', 'div-17'),
  person('p-18', 'Hana Wijayanti', 'div-18'),
  person('p-19', 'Irfan Maulana', 'div-21'),
  person('p-20', 'Eko Prasetyo', 'div-23'),
  person('p-21', 'Bambang Susilo', 'div-23'),
  person('p-22', 'Diana Sutanto', 'div-25'),
  person('p-23', 'Agus Setiawan', 'div-26'),

  // Metadata specialist council. Rudi Hartono approved older records and has since left the company.
  person('p-24', 'Siti Rahayu', 'div-07', { isMetadataSpecialist: true }),
  person('p-25', 'Ahmad Fauzi', 'div-07', { isMetadataSpecialist: true }),
  person('p-26', 'Rina Marlina', 'div-07', { isMetadataSpecialist: true }),
  { ...person('p-27', 'Rudi Hartono', 'div-07'), active: false },

  // Administrators
  person('p-28', 'Rangga Aditya', 'div-15', { isPlatformAdministrator: true, isCatalogAdministrator: true }),
  person('p-29', 'Nanda Kusumo', 'div-07', { isPlatformAdministrator: true }),
  person('p-30', 'Dimas Ardiansyah', 'div-14', { isCatalogAdministrator: true }),

  // People who submit metadata
  person('p-31', 'Rizky Ramadhan', 'div-01'),
  person('p-32', 'Arif Nugroho', 'div-02'),
  person('p-33', 'Sari Utami', 'div-04'),
  person('p-34', 'Melati Puspita', 'div-06'),
  person('p-35', 'Lestari Ningsih', 'div-09'),
  person('p-36', 'Wahyu Saputra', 'div-10'),
  person('p-37', 'Citra Maharani', 'div-15'),
  person('p-38', 'Galih Pratama', 'div-17'),
  person('p-39', 'Bayu Prakoso', 'div-18'),
  person('p-40', 'Vina Kartika', 'div-21'),
  person('p-41', 'Nurul Aini', 'div-23'),
  person('p-42', 'Fajar Siregar', 'div-25'),
  person('p-43', 'Putri Amelia', 'div-26'),
];

const division = (id, name, dataSteward = null, dataOwner = null) => ({ id, name, dataSteward, dataOwner, hidden: false });

export const divisions = [
  division('div-01', 'Direktorat Keuangan', 'p-01', 'p-02'),
  division('div-02', 'Direktorat Operasional', 'p-03', 'p-04'),
  division('div-03', 'Divisi Branch Network'),
  division('div-04', 'Divisi Compliance', 'p-05', 'p-06'),
  division('div-05', 'Divisi Core Banking Operations'),
  division('div-06', 'Divisi Corporate Banking', 'p-07', 'p-08'),
  division('div-07', 'Divisi Data Governance'),
  division('div-08', 'Divisi Credit Assessment'),
  division('div-27', 'Divisi Credit Risk Analytics'),
  division('div-09', 'Divisi Customer Data', 'p-09', 'p-10'),
  division('div-10', 'Divisi Customer Experience', 'p-11', 'p-12'),
  division('div-11', 'Divisi Customer Onboarding'),
  division('div-12', 'Divisi Customer Service'),
  division('div-13', 'Divisi Digital Banking', 'p-13', 'p-14'),
  division('div-14', 'Divisi IT Core Banking'),
  division('div-15', 'Divisi IT Operations', 'p-15', 'p-16'),
  division('div-16', 'Divisi KYC Operations'),
  division('div-17', 'Divisi Kartu Kredit', 'p-15', 'p-17'),
  division('div-18', 'Divisi Kredit', 'p-13', 'p-18'),
  division('div-19', 'Divisi Loan Origination'),
  division('div-20', 'Divisi Product Development'),
  division('div-21', 'Divisi Product Management', 'p-11', 'p-19'),
  division('div-22', 'Divisi Risk Analytics'),
  division('div-23', 'Divisi Risk Management', 'p-20', 'p-21'),
  division('div-24', 'Divisi Transaction Processing'),
  division('div-25', 'Divisi Treasury', 'p-09', 'p-22'),
  division('div-26', 'Divisi Wealth Management', 'p-09', 'p-23'),
];

// The lists people pick from in forms, in the order they are offered. `list` says which list a value belongs to.
const value = (list, id, name, description, extra = {}) => ({ list, id, name, description, hidden: false, ...extra });

export const listValues = [
  value('dataDomains', 'dom-1', 'Customer', 'Who the organization’s customers are: identity, contact details, profile and segment'),
  value('dataDomains', 'dom-2', 'Operations', 'Day-to-day running of the business: transactions, balances, channels and branches'),
  value('dataDomains', 'dom-3', 'Risk', 'Measuring and managing credit, market, liquidity and operational risk'),
  value('dataDomains', 'dom-4', 'Credit', 'Loans and credit products: applications, exposure, collateral and repayment'),
  value('dataDomains', 'dom-5', 'Product', 'The organization’s products, their features, prices and performance'),
  value('dataDomains', 'dom-6', 'Compliance', 'Regulatory reporting, legal requirements, audits and policy checks'),

  value('dataTypes', 'type-1', 'String', 'Text, such as a name or a code'),
  value('dataTypes', 'type-2', 'Integer', 'A whole number, such as a count of transactions'),
  value('dataTypes', 'type-3', 'Decimal', 'A number with decimals, such as an amount in rupiah'),
  value('dataTypes', 'type-4', 'DateTime', 'A date, with or without a time'),
  value('dataTypes', 'type-5', 'Boolean', 'Yes or no'),

  value('datasetTypes', 'dst-1', 'Dashboard', 'Charts and figures people look at, such as a daily finance dashboard'),
  value('datasetTypes', 'dst-2', 'Table', 'A table in a database'),
  value('datasetTypes', 'dst-3', 'View', 'A saved query over one or more tables'),
  value('datasetTypes', 'dst-4', 'Report', 'A document produced on a schedule, such as a monthly regulatory report'),

  // The four badge colors are fixed by the design system, so there are exactly four levels (AD-8).
  value('confidentialityLevels', 'conf-1', 'C1', 'Can be shared outside the organization, such as a published price list', { label: 'Public' }),
  value('confidentialityLevels', 'conf-2', 'C2', 'For every employee, but not for anyone outside the organization', { label: 'Internal' }),
  value('confidentialityLevels', 'conf-3', 'C3', 'Only for the divisions and roles that need it, such as customer profiles', { label: 'Confidential' }),
  value('confidentialityLevels', 'conf-4', 'C4', 'Strictly limited: leaking it would cause serious harm, such as salaries or account balances', { label: 'Restricted' }),

  value('elementCategories', 'cat-1', 'Identifier', 'Picks out one record, such as a customer or account number'),
  value('elementCategories', 'cat-2', 'Contact Information', 'How to reach someone: phone, email, address'),
  value('elementCategories', 'cat-3', 'Financial Metric', 'An amount or ratio about money, such as a balance or income'),
  value('elementCategories', 'cat-4', 'Risk Metric', 'A measure of risk, such as a credit score or probability of default'),
  value('elementCategories', 'cat-5', 'Reference Data', 'A code from a fixed list, such as a branch or currency code'),
  value('elementCategories', 'cat-6', 'Compliance Status', 'The result of a compliance check, such as a KYC status'),
  value('elementCategories', 'cat-7', 'Temporal', 'A date or time something happened'),
];
