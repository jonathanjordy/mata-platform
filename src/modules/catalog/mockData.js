// Mock data for the Catalog module. Only index.js reads this file.

export const catalogData = [
  {
    id: 'cat-001', source: 'core-banking-db / production / public',
    name: 'customer_account', type: 'Table',
    description: 'Master table containing all customer account records including savings, current, and time deposit accounts with their balances and status.',
    owners: ['RPT', 'SMB', 'MBD', 'DKU', 'FIN'],
    domains: ['Domain Customer', 'Domain Account']
  },
  {
    id: 'cat-002', source: 'core-banking-db / production / public',
    name: 'transaction_history', type: 'Table',
    description: 'Historical transaction records for all account types including deposits, withdrawals, transfers, and fee charges with timestamps.',
    owners: ['RPT', 'OPS'],
    domains: ['Domain Transaction']
  },
  {
    id: 'cat-003', source: 'risk-datamart / analytics / risk',
    name: 'credit_scoring_model', type: 'Stored Procedure',
    description: 'Stored procedure that calculates credit scores based on customer demographic data, payment history, and bureau information.',
    owners: ['Risk Dept', 'Data Science'],
    domains: ['Domain Risk', 'Domain Credit']
  },
  {
    id: 'cat-004', source: 'loan-system-db / production / loan',
    name: 'loan_portfolio', type: 'Table',
    description: 'Active and historical loan records with disbursement details, repayment schedules, collateral info, and current outstanding balances.',
    owners: ['SMB', 'RPT', 'FIN', 'Risk Dept'],
    domains: ['Domain Lending', 'Domain Risk']
  },
  {
    id: 'cat-005', source: 'dw-enterprise / warehouse / finance',
    name: 'daily_treasury_position', type: 'Table',
    description: 'End-of-day treasury positions including liquidity ratios, interbank placements, bond portfolio valuations, and funding sources.',
    owners: ['Treasury'],
    domains: ['Domain Treasury', 'Domain Finance']
  },
  {
    id: 'cat-006', source: 'core-banking-db / production / public',
    name: 'sp_calculate_interest', type: 'Stored Procedure',
    description: 'Calculates daily accrued interest for all savings and time deposit products based on tiered rate configurations.',
    owners: ['OPS', 'FIN'],
    domains: ['Domain Account']
  },
  {
    id: 'cat-007', source: 'fraud-detection / realtime / alerts',
    name: 'fraud_alert_signals', type: 'Table',
    description: 'Real-time fraud detection signals from transaction monitoring including risk scores, rule triggers, and alert dispositions.',
    owners: ['Fraud Ops', 'Compliance'],
    domains: ['Domain Fraud', 'Domain Compliance']
  },
  {
    id: 'cat-008', source: 'core-banking-db', name: 'core-banking-db', type: 'Database',
    description: 'Primary core banking database hosting customer, account, and transaction data for all retail and commercial banking products.',
    owners: ['IT Infra', 'DBA Team'],
    domains: ['Domain Core Banking']
  },
  {
    id: 'cat-009', source: 'dw-enterprise', name: 'dw-enterprise', type: 'Database',
    description: 'Enterprise data warehouse consolidating data from all source systems for reporting, analytics, and regulatory submissions.',
    owners: ['IT Infra', 'Data Engineering'],
    domains: ['Domain Enterprise']
  },
  {
    id: 'cat-010', source: 'core-banking-db / production', name: 'production', type: 'Database Schema',
    description: 'Production schema containing all operational tables, views, and stored procedures for the core banking system.',
    owners: ['DBA Team'],
    domains: ['Domain Core Banking']
  },
  {
    id: 'cat-011', source: 'dw-enterprise / warehouse', name: 'warehouse', type: 'Database Schema',
    description: 'Main warehouse schema with fact and dimension tables used for enterprise analytics and management reporting.',
    owners: ['Data Engineering'],
    domains: ['Domain Enterprise']
  },
  {
    id: 'cat-012', source: 'dw-enterprise / warehouse / finance', name: 'regulatory_capital', type: 'Table',
    description: 'Regulatory capital computation results including CET1 ratios, risk-weighted assets, and leverage ratios for OJK submissions.',
    owners: ['Finance', 'Risk Dept', 'Compliance'],
    domains: ['Domain Regulatory', 'Domain Finance']
  },
  {
    id: 'cat-013', source: 'kyc-platform / compliance / screening',
    name: 'customer_due_diligence', type: 'Table',
    description: 'Customer KYC records with identity verification status, risk classification, PEP screening results, and document references.',
    owners: ['Compliance', 'Onboarding'],
    domains: ['Domain Compliance', 'Domain Customer']
  },
  {
    id: 'cat-014', source: 'digital-channel-api', name: 'digital-channel-api', type: 'Service',
    description: 'RESTful API service powering mobile banking and internet banking platforms, handling authentication, transactions, and account inquiries.',
    owners: ['Digital Banking', 'IT Infra'],
    domains: ['Domain Digital']
  },
  {
    id: 'cat-015', source: 'notification-service', name: 'notification-service', type: 'Service',
    description: 'Centralized notification service managing SMS, email, and push notification delivery for transaction alerts and marketing campaigns.',
    owners: ['Digital Banking', 'Marketing'],
    domains: ['Domain Digital', 'Domain Marketing']
  },
  {
    id: 'cat-016', source: 'risk-datamart / analytics / risk',
    name: 'sp_pd_lgd_calculator', type: 'Stored Procedure',
    description: 'Computes Probability of Default and Loss Given Default parameters for IFRS 9 expected credit loss provisioning.',
    owners: ['Risk Dept', 'Finance'],
    domains: ['Domain Risk', 'Domain Regulatory']
  },
  {
    id: 'cat-017', source: 'loan-system-db / production / loan',
    name: 'collateral_registry', type: 'Table',
    description: 'Registry of all collateral assets pledged against loans including property valuations, vehicle records, and guarantee instruments.',
    owners: ['SMB', 'RPT', 'Legal'],
    domains: ['Domain Lending']
  },
  {
    id: 'cat-018', source: 'core-banking-db / production / hr',
    name: 'employee_master', type: 'Table',
    description: 'Employee information including branch assignment, role, authorization levels, and performance tracking for internal audit compliance.',
    owners: ['HR', 'Internal Audit'],
    domains: ['Domain HR', 'Domain Employee']
  },
  {
    id: 'cat-019', source: 'risk-datamart / analytics',
    name: 'analytics', type: 'Database Schema',
    description: 'Analytics schema in the risk datamart containing scoring models, stress test results, and portfolio risk aggregations.',
    owners: ['Data Science', 'Risk Dept'],
    domains: ['Domain Risk']
  },
  {
    id: 'cat-020', source: 'dw-enterprise / warehouse / marketing',
    name: 'campaign_performance', type: 'Table',
    description: 'Marketing campaign tracking data with response rates, conversion metrics, cost per acquisition, and customer segment targeting results.',
    owners: ['Marketing', 'Digital Banking'],
    domains: ['Domain Marketing']
  }
];

export const tableDetailData = {
  'cat-001': { name: 'customer_account', source: 'core-banking-db / production / public', schema: 'public', database: 'core-banking-db', dbType: 'postgresql', dbIp: '10.120.5.21:5432', lastScanned: '07 Feb 2025, 02:15 AM', lastScannedBy: 'scheduler-svc' },
  'cat-002': { name: 'transaction_history', source: 'core-banking-db / production / public', schema: 'public', database: 'core-banking-db', dbType: 'postgresql', dbIp: '10.120.5.21:5432', lastScanned: '07 Feb 2025, 02:15 AM', lastScannedBy: 'scheduler-svc' },
  'cat-004': { name: 'loan_portfolio', source: 'loan-system-db / production / loan', schema: 'loan', database: 'loan-system-db', dbType: 'mssql', dbIp: '10.120.8.44:1433', lastScanned: '06 Feb 2025, 11:30 PM', lastScannedBy: 'admin.dba' },
  'cat-005': { name: 'daily_treasury_position', source: 'dw-enterprise / warehouse / finance', schema: 'finance', database: 'dw-enterprise', dbType: 'postgresql', dbIp: '10.120.6.10:5432', lastScanned: '07 Feb 2025, 01:00 AM', lastScannedBy: 'scheduler-svc' },
  'cat-007': { name: 'fraud_alert_signals', source: 'fraud-detection / realtime / alerts', schema: 'alerts', database: 'fraud-detection', dbType: 'postgresql', dbIp: '10.120.9.15:5432', lastScanned: '07 Feb 2025, 03:45 AM', lastScannedBy: 'scheduler-svc' },
  'cat-012': { name: 'regulatory_capital', source: 'dw-enterprise / warehouse / finance', schema: 'finance', database: 'dw-enterprise', dbType: 'postgresql', dbIp: '10.120.6.10:5432', lastScanned: '07 Feb 2025, 01:00 AM', lastScannedBy: 'scheduler-svc' },
  'cat-013': { name: 'customer_due_diligence', source: 'kyc-platform / compliance / screening', schema: 'screening', database: 'kyc-platform', dbType: 'oracle', dbIp: '10.120.7.30:1521', lastScanned: '05 Feb 2025, 09:00 PM', lastScannedBy: 'admin.dba' },
  'cat-017': { name: 'collateral_registry', source: 'loan-system-db / production / loan', schema: 'loan', database: 'loan-system-db', dbType: 'mssql', dbIp: '10.120.8.44:1433', lastScanned: '06 Feb 2025, 11:30 PM', lastScannedBy: 'admin.dba' },
  'cat-018': { name: 'employee_master', source: 'core-banking-db / production / hr', schema: 'hr', database: 'core-banking-db', dbType: 'postgresql', dbIp: '10.120.5.21:5432', lastScanned: '07 Feb 2025, 02:15 AM', lastScannedBy: 'scheduler-svc' },
  'cat-020': { name: 'campaign_performance', source: 'dw-enterprise / warehouse / marketing', schema: 'marketing', database: 'dw-enterprise', dbType: 'postgresql', dbIp: '10.120.6.10:5432', lastScanned: '07 Feb 2025, 01:00 AM', lastScannedBy: 'scheduler-svc' },
};

export const attributeData = [
  { name: 'employee_id', type: 'Numeric', description: 'Identifier unik karyawan.', tags: ['PII'], glossary: 'Employee ID' },
  { name: 'employee_name', type: 'Varchar', description: 'Nama lengkap karyawan sesuai dokumen resmi.', tags: ['PII'], glossary: 'Employee Name' },
  { name: 'employee_address', type: 'Varchar', description: 'Alamat tempat tinggal karyawan yang terdaftar.', tags: ['PII'], glossary: '' },
  { name: 'title_id', type: 'Numeric', description: 'Kode referensi jabatan karyawan.', tags: [], glossary: 'Job Title' },
  { name: 'gender', type: 'Varchar', description: 'Jenis kelamin karyawan (M/F).', tags: ['PII'], glossary: '' },
  { name: 'date_of_birth', type: 'Date', description: 'Tanggal lahir karyawan.', tags: ['PII'], glossary: 'Date of Birth' },
  { name: 'branch_code', type: 'Varchar', description: 'Kode cabang tempat karyawan ditugaskan.', tags: [], glossary: 'Branch Code' },
  { name: 'hire_date', type: 'Date', description: 'Tanggal karyawan mulai bekerja.', tags: [], glossary: '' },
  { name: 'status', type: 'Varchar', description: 'Status aktif atau non-aktif karyawan.', tags: [], glossary: 'Employee Status' },
];

export const profilingData = [
  { name: 'employee_id', dataType: 'int8', nullPct: 0, uniquePct: 100, distinctPct: 100, valueCount: 576, tests: 2, status: 'Passed' },
  { name: 'employee_name', dataType: 'varchar', nullPct: 0, uniquePct: 98, distinctPct: 98, valueCount: 576, tests: 1, status: 'Passed' },
  { name: 'employee_address', dataType: 'varchar', nullPct: 5, uniquePct: 95, distinctPct: 92, valueCount: 547, tests: 1, status: 'Warning' },
  { name: 'title_id', dataType: 'int4', nullPct: 0, uniquePct: 3, distinctPct: 3, valueCount: 576, tests: 1, status: 'Passed' },
  { name: 'gender', dataType: 'varchar', nullPct: 0, uniquePct: 0, distinctPct: 0, valueCount: 576, tests: 1, status: 'Passed' },
  { name: 'date_of_birth', dataType: 'date', nullPct: 2, uniquePct: 87, distinctPct: 85, valueCount: 564, tests: 2, status: 'Passed' },
  { name: 'branch_code', dataType: 'varchar', nullPct: 0, uniquePct: 5, distinctPct: 5, valueCount: 576, tests: 1, status: 'Passed' },
  { name: 'hire_date', dataType: 'date', nullPct: 0, uniquePct: 62, distinctPct: 60, valueCount: 576, tests: 1, status: 'Passed' },
  { name: 'status', dataType: 'varchar', nullPct: 0, uniquePct: 0, distinctPct: 0, valueCount: 576, tests: 1, status: 'Passed' },
];

// Data Quality mock data mapped by resource/table ID
export const tableDataQualityData = {
  'cat-001': {
    metrics: [
      { name: 'Completeness', score: 99.8, status: 'Passed', description: 'Percentage of non-null required fields.' },
      { name: 'Accuracy', score: 98.5, status: 'Passed', description: 'Verification against master databases.' },
      { name: 'Consistency', score: 97.2, status: 'Passed', description: 'Cross-system reconciliation rate.' },
      { name: 'Timeliness', score: 100.0, status: 'Passed', description: 'Data availability against SLA schedule.' },
      { name: 'Uniqueness', score: 100.0, status: 'Passed', description: 'Duplicate record checking.' },
      { name: 'Validity', score: 94.8, status: 'Warning', description: 'Format and business rules compliance.' }
    ],
    jobs: [
      { id: 'DQ-JOB-101', name: 'uniqueness_customer_id', rule: 'Uniqueness Check', target: 'customer_id', status: 'Completed', result: '100% Passed', runTime: '07 Feb 2025, 03:00 AM' },
      { id: 'DQ-JOB-102', name: 'email_format_check', rule: 'Validity Check', target: 'email_address', status: 'Completed', result: '94.8% Valid (23 errors)', runTime: '07 Feb 2025, 03:15 AM' },
      { id: 'DQ-JOB-103', name: 'balance_reconciliation', rule: 'Consistency Check', target: 'current_balance', status: 'Running', result: 'In Progress (72%)', runTime: 'Just now' },
      { id: 'DQ-JOB-104', name: 'phone_completeness', rule: 'Completeness Check', target: 'phone_number', status: 'Scheduled', result: 'Pending', runTime: 'Scheduled for 08 Feb' }
    ]
  },
  'cat-002': {
    metrics: [
      { name: 'Completeness', score: 100.0, status: 'Passed', description: 'Percentage of non-null required fields.' },
      { name: 'Accuracy', score: 99.9, status: 'Passed', description: 'Verification against master databases.' },
      { name: 'Consistency', score: 99.5, status: 'Passed', description: 'Cross-system reconciliation rate.' },
      { name: 'Timeliness', score: 99.8, status: 'Passed', description: 'Data availability against SLA schedule.' },
      { name: 'Uniqueness', score: 100.0, status: 'Passed', description: 'Duplicate record checking.' },
      { name: 'Validity', score: 99.2, status: 'Passed', description: 'Format and business rules compliance.' }
    ],
    jobs: [
      { id: 'DQ-JOB-201', name: 'uniqueness_txn_id', rule: 'Uniqueness Check', target: 'transaction_id', status: 'Completed', result: '100% Passed', runTime: '07 Feb 2025, 02:00 AM' },
      { id: 'DQ-JOB-202', name: 'txn_amount_range', rule: 'Validity Check', target: 'amount', status: 'Completed', result: '100% Valid', runTime: '07 Feb 2025, 02:10 AM' },
      { id: 'DQ-JOB-203', name: 'account_fk_reconciliation', rule: 'Consistency Check', target: 'account_number', status: 'Completed', result: '99.5% Consistent', runTime: '07 Feb 2025, 02:15 AM' }
    ]
  },
  'cat-018': {
    metrics: [
      { name: 'Completeness', score: 98.2, status: 'Passed', description: 'Percentage of non-null required fields.' },
      { name: 'Accuracy', score: 95.5, status: 'Passed', description: 'Verification against master databases.' },
      { name: 'Consistency', score: 96.0, status: 'Passed', description: 'Cross-system reconciliation rate.' },
      { name: 'Timeliness', score: 92.4, status: 'Warning', description: 'Data availability against SLA schedule.' },
      { name: 'Uniqueness', score: 99.1, status: 'Passed', description: 'Duplicate record checking.' },
      { name: 'Validity', score: 91.8, status: 'Warning', description: 'Format and business rules compliance.' }
    ],
    jobs: [
      { id: 'DQ-JOB-801', name: 'uniqueness_employee_id', rule: 'Uniqueness Check', target: 'employee_id', status: 'Completed', result: '100% Passed', runTime: '07 Feb 2025, 01:00 AM' },
      { id: 'DQ-JOB-802', name: 'address_null_check', rule: 'Completeness Check', target: 'employee_address', status: 'Completed', result: '95.0% Passed (5% nulls)', runTime: '07 Feb 2025, 01:10 AM' },
      { id: 'DQ-JOB-803', name: 'dob_validity_range', rule: 'Validity Check', target: 'date_of_birth', status: 'Completed', result: '98.0% Valid (2% in future/invalid)', runTime: '07 Feb 2025, 01:15 AM' },
      { id: 'DQ-JOB-804', name: 'branch_code_consistency', rule: 'Consistency Check', target: 'branch_code', status: 'Running', result: 'In Progress (45%)', runTime: 'Just now' }
    ]
  }
};

export const defaultDataQualityData = {
  metrics: [
    { name: 'Completeness', score: 97.5, status: 'Passed', description: 'Percentage of non-null required fields.' },
    { name: 'Accuracy', score: 96.0, status: 'Passed', description: 'Verification against master databases.' },
    { name: 'Consistency', score: 95.0, status: 'Warning', description: 'Cross-system reconciliation rate.' },
    { name: 'Timeliness', score: 98.0, status: 'Passed', description: 'Data availability against SLA schedule.' },
    { name: 'Uniqueness', score: 99.0, status: 'Passed', description: 'Duplicate record checking.' },
    { name: 'Validity', score: 94.0, status: 'Warning', description: 'Format and business rules compliance.' }
  ],
  jobs: [
    { id: 'DQ-JOB-901', name: 'generic_uniqueness_check', rule: 'Uniqueness Check', target: 'Primary Key', status: 'Completed', result: '99.0% Passed', runTime: '07 Feb 2025, 01:00 AM' },
    { id: 'DQ-JOB-902', name: 'generic_null_check', rule: 'Completeness Check', target: 'All Columns', status: 'Completed', result: '97.5% Passed', runTime: '07 Feb 2025, 01:15 AM' },
    { id: 'DQ-JOB-903', name: 'generic_business_rules', rule: 'Validity Check', target: 'Numeric Columns', status: 'Running', result: 'In Progress (40%)', runTime: 'Just now' }
  ]
};

// Programmatic generation of 50 records for each of the 10 data catalog tables
const generateDataSamples = () => {
  const samples = {};
  
  const firstNames = ["Budi", "Siti", "Ahmad", "Rudi", "Dewi", "Eko", "Fitri", "Hendra", "Indah", "Joko", "Kartika", "Agus", "Sri", "Andi", "Rina", "Toni", "Yanti", "Hadi", "Mega", "Dedi", "Arief", "Diana", "Ferry", "Gita", "Irfan", "Lina", "Mawan", "Novi", "Oscar", "Putri"];
  const lastNames = ["Santoso", "Rahayu", "Fauzi", "Hartono", "Lestari", "Prasetyo", "Handayani", "Gunawan", "Permata", "Widodo", "Sari", "Wibowo", "Kusuma", "Hidayat", "Saputra", "Wijaya", "Siregar", "Lubis", "Nasution", "Ginting", "Putra", "Utami", "Subagyo", "Setiawan", "Budiman", "Nugroho", "Pratama", "Ramadhan", "Halim", "Tan"];
  const cities = ["Jakarta Selatan", "Jakarta Pusat", "Jakarta Barat", "Bandung", "Surabaya", "Semarang", "Yogyakarta", "Medan", "Makassar", "Denpasar", "Tangerang", "Bekasi", "Depok", "Bogor", "Palembang"];
  const streets = ["Jl. Sudirman", "Jl. Gatot Subroto", "Jl. MH Thamrin", "Jl. Rasuna Said", "Jl. Asia Afrika", "Jl. Pemuda", "Jl. Dago", "Jl. Malioboro", "Jl. Gajah Mada", "Jl. Diponegoro"];
  
  const getRandomElement = (arr, index) => arr[index % arr.length];
  
  // 1. customer_account
  samples['customer_account'] = Array.from({ length: 50 }, (_, i) => {
    const accNum = `120-00-${String(10001 + i).padStart(5, '0')}`;
    const custId = `CUST-${String(30001 + i).padStart(5, '0')}`;
    const fName = getRandomElement(firstNames, i);
    const lName = getRandomElement(lastNames, i + 3);
    const accTypes = ["Savings", "Checking", "Time Deposit", "Joint Account"];
    const type = getRandomElement(accTypes, i);
    const balance = Math.round((5000000 + (i * 47352840) % 995000000) * 100) / 100;
    const currencies = ["IDR", "IDR", "IDR", "IDR", "USD"];
    const currency = getRandomElement(currencies, i);
    const statuses = ["Active", "Active", "Active", "Dormant", "Frozen"];
    const status = getRandomElement(statuses, i);
    const year = 2020 + (i % 5);
    const month = String(1 + (i % 12)).padStart(2, '0');
    const day = String(1 + (i % 28)).padStart(2, '0');
    
    return {
      account_number: accNum,
      customer_id: custId,
      customer_name: `${fName} ${lName}`,
      account_type: type,
      currency: currency,
      balance: currency === "USD" ? Math.round((balance / 16000) * 100) / 100 : balance,
      status: status,
      opened_date: `${year}-${month}-${day}`
    };
  });

  // 2. transaction_history
  samples['transaction_history'] = Array.from({ length: 50 }, (_, i) => {
    const txnId = `TXN-${String(90000001 + i)}`;
    const accNum = `120-00-${String(10001 + (i % 10)).padStart(5, '0')}`;
    const types = ["Transfer Out", "Transfer In", "ATM Withdrawal", "Bill Payment", "Interest Credit"];
    const type = getRandomElement(types, i);
    const amount = Math.round((10000 + (i * 243520) % 15000000) * 100) / 100;
    const channels = ["Mobile App", "ATM", "Internet Banking", "EDC", "Branch"];
    const channel = getRandomElement(channels, i);
    const refNum = `REF-${String(123456 + i * 7).padStart(8, '0')}`;
    const statuses = ["Success", "Success", "Success", "Failed", "Success"];
    
    return {
      transaction_id: txnId,
      account_number: accNum,
      transaction_type: type,
      amount: amount,
      currency: "IDR",
      transaction_time: `2025-02-07 10:${String(10 + (i % 50)).padStart(2, '0')}:${String(Math.floor(i * 1.2) % 60).padStart(2, '0')}`,
      channel: channel,
      reference_number: refNum,
      status: getRandomElement(statuses, i)
    };
  });

  // 3. loan_portfolio
  samples['loan_portfolio'] = Array.from({ length: 50 }, (_, i) => {
    const loanId = `LOAN-${String(50001 + i)}`;
    const custId = `CUST-${String(30001 + (i % 25)).padStart(5, '0')}`;
    const types = ["Mortgage", "Car Loan", "Personal Loan", "Business Loan"];
    const type = getRandomElement(types, i);
    const principal = Math.round(50000000 + (i * 37000000) % 1950000000);
    const rate = Math.round((6.5 + (i * 0.35) % 7) * 100) / 100;
    const tenures = [12, 24, 36, 60, 120, 180];
    const tenure = getRandomElement(tenures, i);
    const outstanding = Math.round(principal * (0.1 + (i * 0.17) % 0.85));
    const statuses = ["Current", "Current", "Current", "Special Mention", "Substandard", "Doubtful", "Loss"];
    const status = getRandomElement(statuses, i);
    const year = 2021 + (i % 4);
    const month = String(1 + (i % 12)).padStart(2, '0');
    const day = String(1 + (i % 28)).padStart(2, '0');

    return {
      loan_id: loanId,
      customer_id: custId,
      loan_type: type,
      principal_amount: principal,
      interest_rate_pct: rate,
      tenor_months: tenure,
      outstanding_balance: outstanding,
      disbursement_date: `${year}-${month}-${day}`,
      status: status
    };
  });

  // 4. daily_treasury_position
  samples['daily_treasury_position'] = Array.from({ length: 50 }, (_, i) => {
    const posId = `POS-2025-${String(101 + i)}`;
    const types = ["Government Bond", "SBI", "Interbank Placement", "Corporate Bond"];
    const type = getRandomElement(types, i);
    const names = ["FR-0081", "FR-0082", "SBI-1M", "SR-017", "BOND-INDY-02", "BOND-BBRI-11"];
    const name = getRandomElement(names, i);
    const nominal = Math.round(10000000000 + (i * 12345678900) % 490000000000);
    const coupon = Math.round((5.2 + (i * 0.15) % 3) * 100) / 100;
    const year = 2025 + (i % 10);
    const month = String(1 + (i % 12)).padStart(2, '0');
    const day = String(1 + (i % 28)).padStart(2, '0');
    const counterparties = ["Bank Indonesia", "Bank Mandiri", "Ministry of Finance", "Indo Premier", "Mandiri Sekuritas"];
    
    return {
      position_id: posId,
      instrument_type: type,
      instrument_name: name,
      currency: "IDR",
      nominal_value: nominal,
      coupon_pct: coupon,
      maturity_date: `${year}-${month}-${day}`,
      counterparty: getRandomElement(counterparties, i)
    };
  });

  // 5. fraud_alert_signals
  samples['fraud_alert_signals'] = Array.from({ length: 50 }, (_, i) => {
    const alertId = `ALR-${String(80001 + i)}`;
    const txnId = `TXN-${String(90000001 + i * 2)}`;
    const custId = `CUST-${String(30001 + i * 3).padStart(5, '0')}`;
    const score = 50 + (i * 7) % 50;
    const rules = ["High Value Transaction", "Foreign IP Address", "Rapid Velocity Alert", "Midnight Withdrawal", "Card Present / Card Not Present Conflict"];
    const statuses = ["Under Investigation", "Confirmed Fraud", "Dismissed - False Positive"];
    
    return {
      alert_id: alertId,
      transaction_id: txnId,
      customer_id: custId,
      risk_score: score,
      rule_triggered: getRandomElement(rules, i),
      alert_time: `2025-02-07 03:${String(10 + (i % 50)).padStart(2, '0')}:${String(Math.floor(i * 1.2) % 60).padStart(2, '0')}`,
      status: getRandomElement(statuses, i)
    };
  });

  // 6. regulatory_capital
  samples['regulatory_capital'] = Array.from({ length: 50 }, (_, i) => {
    const recordId = `REG-CAP-${String(1001 + i)}`;
    const rwa = 75000 + i * 320;
    const cet1 = Math.round((9000 + i * 78) * 100) / 100;
    const tier1 = Math.round((10500 + i * 85) * 100) / 100;
    const totalCap = Math.round((13000 + i * 90) * 100) / 100;
    const car = Math.round((totalCap / rwa) * 100 * 100) / 100;
    const years = [2021, 2022, 2023, 2024, 2025];
    const year = getRandomElement(years, i);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const period = `${getRandomElement(months, i)} ${year}`;

    return {
      record_id: recordId,
      reporting_period: period,
      CET1_capital_billion: cet1,
      Tier1_capital_billion: tier1,
      total_capital_billion: totalCap,
      RWA_billion: rwa,
      CAR_pct: car,
      compliance_status: "Compliant"
    };
  });

  // 7. customer_due_diligence
  samples['customer_due_diligence'] = Array.from({ length: 50 }, (_, i) => {
    const cddId = `CDD-${String(40001 + i)}`;
    const custId = `CUST-${String(30001 + i).padStart(5, '0')}`;
    const fName = getRandomElement(firstNames, i);
    const lName = getRandomElement(lastNames, i + 1);
    const idTypes = ["KTP", "Passport"];
    const idType = getRandomElement(idTypes, i);
    const idNum = `3171${String(1029384756 + i * 1923).substring(0, 12)}`;
    const peps = ["Non-PEP", "Non-PEP", "PEP - Politician", "PEP - State Official"];
    const screening = ["Clear", "Clear", "Clear", "High Match - False Positive", "True Match"];
    const risks = ["Low", "Low", "Medium", "High"];
    const officers = ["Sarah Connor", "John Connor", "James Bond", "Sherlock Holmes", "Bruce Wayne"];
    const year = 2024 + (i % 2);
    const month = String(1 + (i % 12)).padStart(2, '0');
    const day = String(1 + (i % 28)).padStart(2, '0');

    return {
      cdd_id: cddId,
      customer_id: custId,
      full_name: `${fName} ${lName}`,
      id_type: idType,
      id_number: idNum,
      pep_status: getRandomElement(peps, i),
      screening_result: getRandomElement(screening, i),
      risk_classification: getRandomElement(risks, i),
      last_reviewed_date: `${year}-${month}-${day}`,
      compliance_officer: getRandomElement(officers, i)
    };
  });

  // 8. collateral_registry
  samples['collateral_registry'] = Array.from({ length: 50 }, (_, i) => {
    const collId = `COLL-${String(70001 + i)}`;
    const loanId = `LOAN-${String(50001 + i)}`;
    const types = ["Property (Land & Building)", "Vehicle", "Cash Deposit", "Stock Shares"];
    const type = getRandomElement(types, i);
    const appraisals = [150000000, 300000000, 750000000, 1200000000, 3500000000];
    const appraisal = getRandomElement(appraisals, i) + (i * 1234560) % 50000000;
    const year = 2023 + (i % 2);
    const month = String(1 + (i % 12)).padStart(2, '0');
    const day = String(1 + (i % 28)).padStart(2, '0');
    const kjpps = ["KJPP Rengganis & Rekan", "KJPP Willson & Rekan", "KJPP Dasa & Rekan", "KJPP Internal Valuation"];
    const status = i % 10 === 0 ? "Released" : "Active";

    return {
      collateral_id: collId,
      loan_id: loanId,
      collateral_type: type,
      valuation_amount: appraisal,
      appraisal_date: `${year}-${month}-${day}`,
      kjpp_name: getRandomElement(kjpps, i),
      status: status
    };
  });

  // 9. employee_master
  samples['employee_master'] = Array.from({ length: 50 }, (_, i) => {
    const empId = 10001 + i;
    const fName = getRandomElement(firstNames, i + 5);
    const lName = getRandomElement(lastNames, i + 8);
    const address = `${getRandomElement(streets, i)} No. ${1 + (i * 3) % 150}, ${getRandomElement(cities, i)}`;
    const titleIds = [201, 202, 203, 204];
    const titleLabels = { 201: "Associate", 202: "Senior Specialist", 203: "Manager", 204: "Director" };
    const titleId = getRandomElement(titleIds, i);
    const genders = ["M", "F", "M", "F"];
    const dobYear = 1970 + (i % 30);
    const dobMonth = String(1 + (i % 12)).padStart(2, '0');
    const dobDay = String(1 + (i % 28)).padStart(2, '0');
    const hireYear = 2010 + (i % 15);
    const hireMonth = String(1 + (i % 12)).padStart(2, '0');
    const hireDay = String(1 + (i % 28)).padStart(2, '0');
    const status = i % 15 === 0 ? "Inactive" : "Active";

    return {
      employee_id: empId,
      employee_name: `${fName} ${lName}`,
      employee_address: address,
      title_id: titleId,
      role: titleLabels[titleId],
      gender: getRandomElement(genders, i),
      date_of_birth: `${dobYear}-${dobMonth}-${dobDay}`,
      branch_code: `0${String(123 + (i % 4))}`,
      hire_date: `${hireYear}-${hireMonth}-${hireDay}`,
      status: status
    };
  });

  // 10. campaign_performance
  samples['campaign_performance'] = Array.from({ length: 50 }, (_, i) => {
    const campId = `CAMP-${String(60001 + i)}`;
    const campaigns = ["Hari Raya Savings Promo", "Wealth Cashback", "Credit Card Welcome Bonus", "SME Easy Capital Loan", "GenZ Paylater Launch", "Home Loan Special Rate"];
    const segment = ["Young Professional", "SME Owner", "High Net Worth", "Retail Mass"];
    const channel = ["SMS", "Email", "Push Notification", "Social Media", "Direct Mail"];
    const budget = 50000000 + (i * 12500000) % 450000000;
    const convRate = Math.round((1.2 + (i * 0.35) % 8) * 100) / 100;
    const roi = Math.round((110 + (i * 7) % 240) * 10) / 10;

    return {
      campaign_id: campId,
      campaign_name: getRandomElement(campaigns, i),
      target_segment: getRandomElement(segment, i),
      channel_used: getRandomElement(channel, i),
      budget_idr: budget,
      conversion_rate_pct: convRate,
      ROI_pct: roi,
      start_date: `2025-01-${String(1 + (i % 15)).padStart(2, '0')}`,
      end_date: `2025-02-${String(15 + (i % 13)).padStart(2, '0')}`
    };
  });

  return samples;
};

export const dataSamples = generateDataSamples();

// Lineage mock data showing data flows, node configurations, and attributes
export const tableLineageData = {
  'cat-001': {
    nodes: [
      { id: 'node-crm-api', label: 'CRM API Gateway', type: 'api', logo: 'globe', system: 'External CRM System', x: 50, y: 150, columns: ['cust_id', 'full_name', 'email_address', 'contact_no'] },
      { id: 'node-crm-ingest', label: 'crm_ingest_service', type: 'etl', logo: 'cpu', system: 'Python ETL Ingest', x: 450, y: 150, columns: ['job_id', 'records_processed', 'status'] },
      { id: 'node-customer-account', label: 'customer_account', type: 'table', logo: 'postgres', system: 'core-banking-db / public', x: 850, y: 150, columns: ['customer_id', 'customer_name', 'customer_address', 'title_id', 'gender', 'date_of_birth', 'branch_code', 'hire_date', 'status'] },
      { id: 'node-customer-reconciler', label: 'monthly_reconciler', type: 'etl', logo: 'cpu', system: 'Airflow / Spark', x: 1250, y: 150, columns: ['run_id', 'reconciled_amount', 'variance'] },
      { id: 'node-regulatory-capital', label: 'regulatory_capital', type: 'table', logo: 'postgres', system: 'dw-enterprise / finance', x: 1650, y: 150, columns: ['capital_id', 'reporting_period', 'CET1_capital_billion', 'Tier1_capital_billion', 'total_capital_billion', 'RWA_billion', 'CAR_pct', 'compliance_status'] }
    ],
    edges: [
      { from: 'node-crm-api', to: 'node-crm-ingest' },
      { from: 'node-crm-ingest', to: 'node-customer-account' },
      { from: 'node-customer-account', to: 'node-customer-reconciler' },
      { from: 'node-customer-reconciler', to: 'node-regulatory-capital' }
    ]
  },
  'cat-002': {
    nodes: [
      { id: 'node-atm-switch', label: 'ATM Switch ISO-8583', type: 'api', logo: 'layers', system: 'ATM Terminal Gateway', x: 50, y: 50, columns: ['card_no', 'terminal_id', 'txn_amount', 'txn_time'] },
      { id: 'node-mobile-api', label: 'Mobile Banking Gateway', type: 'api', logo: 'globe', system: 'M-Banking Backend', x: 50, y: 250, columns: ['user_id', 'device_ip', 'amount', 'timestamp'] },
      { id: 'node-txn-ingest', label: 'realtime_txn_processor', type: 'etl', logo: 'cpu', system: 'Kafka / Flink Ingest', x: 450, y: 150, columns: ['partition_id', 'event_time', 'payload'] },
      { id: 'node-txn-history', label: 'transaction_history', type: 'table', logo: 'postgres', system: 'core-banking-db / public', x: 850, y: 150, columns: ['transaction_id', 'account_number', 'transaction_type', 'amount', 'currency', 'transaction_time', 'channel', 'reference_number', 'status'] },
      { id: 'node-fraud-evaluator', label: 'fraud_evaluator', type: 'etl', logo: 'cpu', system: 'Spark ML Pipeline', x: 1250, y: 150, columns: ['score_id', 'fraud_probability', 'flagged'] },
      { id: 'node-fraud-alerts', label: 'fraud_alert_signals', type: 'table', logo: 'postgres', system: 'fraud-detection / alerts', x: 1650, y: 150, columns: ['alert_id', 'transaction_id', 'customer_id', 'risk_score', 'rule_triggered', 'alert_time', 'status'] }
    ],
    edges: [
      { from: 'node-atm-switch', to: 'node-txn-ingest' },
      { from: 'node-mobile-api', to: 'node-txn-ingest' },
      { from: 'node-txn-ingest', to: 'node-txn-history' },
      { from: 'node-txn-history', to: 'node-fraud-evaluator' },
      { from: 'node-fraud-evaluator', to: 'node-fraud-alerts' }
    ]
  }
};

const defaultNodeColumns = ['id', 'name', 'status', 'last_updated'];

export const defaultLineageData = {
  nodes: [
    { id: 'node-source-db', label: 'source_db_table', type: 'table', logo: 'postgres', system: 'OLTP DB / Production', x: 100, y: 150, columns: defaultNodeColumns },
    { id: 'node-etl-tool', label: 'nightly_etl_sync', type: 'etl', logo: 'cpu', system: 'Python ETL Ingest', x: 500, y: 150, columns: ['run_id', 'status', 'start_time'] },
    { id: 'node-target-table', label: 'target_dw_table', type: 'table', logo: 'postgres', system: 'dw-enterprise / public', x: 900, y: 150, columns: ['dw_id', 'source_id', 'name', 'status', 'inserted_at'] }
  ],
  edges: [
    { from: 'node-source-db', to: 'node-etl-tool' },
    { from: 'node-etl-tool', to: 'node-target-table' }
  ]
};

// Table Profiling mock data
export const tableProfileData = {
  'cat-001': {
    rowCount: '576,204',
    columnCount: '9',
    size: '185.4 MB',
    createdDate: '12 Apr 2024',
    lastUpdated: '24 May 2026',
    duplicateRows: '1,152',
    duplicateRowsPct: '0.20',
    nullCells: '5,185',
    nullCellsPct: '0.10',
    primaryKeyStatus: 'Valid (100% unique, 0% null)',
    foreignKeyStatus: '99.8% Referential Integrity (2 orphaned records)',
    dataTypesDistribution: [
      { type: 'Varchar / Text', count: 5, pct: 55.6 },
      { type: 'Date / Time', count: 2, pct: 22.2 },
      { type: 'Numeric / Int', count: 2, pct: 22.2 }
    ],
    scansCount30d: '48,200',
    readWriteRatio: '92% Read / 8% Write',
    avgQueryLatencyMs: '14.5 ms',
    topUsers: ['banking-app-service', 'reporting-scheduler', 'risk-analytics-team'],
    recentQueries: [
      { query: 'SELECT * FROM customer_account WHERE customer_id = $1', user: 'banking-app-service', time: '24 May 2026, 09:12 AM', latency: '4ms' },
      { query: 'SELECT branch_code, COUNT(*) FROM customer_account GROUP BY branch_code', user: 'reporting-scheduler', time: '24 May 2026, 08:00 AM', latency: '125ms' },
      { query: 'UPDATE customer_account SET status = $1 WHERE customer_id = $2', user: 'banking-app-service', time: '24 May 2026, 07:45 AM', latency: '8ms' }
    ]
  },
  'cat-002': {
    rowCount: '24,891,002',
    columnCount: '9',
    size: '12.4 GB',
    createdDate: '15 Apr 2024',
    lastUpdated: '24 May 2026',
    duplicateRows: '0',
    duplicateRowsPct: '0.00',
    nullCells: '0',
    nullCellsPct: '0.00',
    primaryKeyStatus: 'Valid (100% unique, 0% null)',
    foreignKeyStatus: '100% Referential Integrity',
    dataTypesDistribution: [
      { type: 'Numeric / Decimal', count: 4, pct: 44.4 },
      { type: 'Varchar / Text', count: 3, pct: 33.3 },
      { type: 'Timestamp', count: 2, pct: 22.3 }
    ],
    scansCount30d: '1,420,500',
    readWriteRatio: '65% Read / 35% Write',
    avgQueryLatencyMs: '42.1 ms',
    topUsers: ['atm-switch-gateway', 'fraud-evaluator-job', 'dw-etl-pipeline'],
    recentQueries: [
      { query: 'INSERT INTO transaction_history VALUES ($1, $2, $3...)', user: 'atm-switch-gateway', time: '24 May 2026, 09:15 AM', latency: '15ms' },
      { query: 'SELECT SUM(amount) FROM transaction_history WHERE account_number = $1', user: 'mobile-api-svc', time: '24 May 2026, 09:14 AM', latency: '22ms' },
      { query: 'SELECT * FROM transaction_history WHERE status = \'flagged\'', user: 'fraud-evaluator-job', time: '24 May 2026, 09:10 AM', latency: '180ms' }
    ]
  },
  'cat-018': {
    rowCount: '576',
    columnCount: '9',
    size: '150 KB',
    createdDate: '12 Apr 2024',
    lastUpdated: '10 Oct 2024',
    duplicateRows: '0',
    duplicateRowsPct: '0.00',
    nullCells: '43',
    nullCellsPct: '0.83',
    primaryKeyStatus: 'Valid (100% unique, 0% null)',
    foreignKeyStatus: '100% Referential Integrity',
    dataTypesDistribution: [
      { type: 'Varchar / Text', count: 5, pct: 55.6 },
      { type: 'Numeric / Int', count: 2, pct: 22.2 },
      { type: 'Date / Time', count: 2, pct: 22.2 }
    ],
    scansCount30d: '185',
    readWriteRatio: '98% Read / 2% Write',
    avgQueryLatencyMs: '2.4 ms',
    topUsers: ['hr-portal-backend', 'payroll-service', 'admin-management'],
    recentQueries: [
      { query: 'SELECT * FROM employee_master WHERE employee_id = $1', user: 'hr-portal-backend', time: '24 May 2026, 08:30 AM', latency: '2ms' },
      { query: 'SELECT * FROM employee_master WHERE status = \'Active\'', user: 'payroll-service', time: '24 May 2026, 06:00 AM', latency: '5ms' }
    ]
  }
};

export const defaultTableProfileData = {
  rowCount: '150,000',
  columnCount: '8',
  size: '45.2 MB',
  createdDate: '01 Jan 2025',
  lastUpdated: '24 May 2026',
  duplicateRows: '0',
  duplicateRowsPct: '0.00',
  nullCells: '1,200',
  nullCellsPct: '0.10',
  primaryKeyStatus: 'Valid (100% unique, 0% null)',
  foreignKeyStatus: '100% Referential Integrity',
  dataTypesDistribution: [
    { type: 'Varchar / Text', count: 4, pct: 50.0 },
    { type: 'Numeric / Int', count: 3, pct: 37.5 },
    { type: 'Date / Time', count: 1, pct: 12.5 }
  ],
  scansCount30d: '2,500',
  readWriteRatio: '90% Read / 10% Write',
  avgQueryLatencyMs: '8.2 ms',
  topUsers: ['analytics-dashboard', 'data-sync-service'],
  recentQueries: [
    { query: 'SELECT * FROM table WHERE id = $1', user: 'analytics-dashboard', time: '24 May 2026, 09:00 AM', latency: '3ms' },
    { query: 'SELECT COUNT(*) FROM table', user: 'data-sync-service', time: '24 May 2026, 05:00 AM', latency: '15ms' }
  ]
};
