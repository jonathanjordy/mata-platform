// Mock data for GAMMA application

// Linked data elements for datasets
export const datasetLinkedElements = {
  'ds-001': ['de-002', 'de-003', 'de-005'],
  'ds-002': ['de-001', 'de-006', 'de-010'],
  'ds-003': ['de-002', 'de-003'],
  'ds-004': ['de-003', 'de-007'],
  'ds-005': ['de-004', 'de-007'],
  'ds-006': ['de-005', 'de-002'],
  'ds-007': ['de-003', 'de-001', 'de-006'],
  'ds-008': ['de-001', 'de-011'],
  'ds-009': ['de-001', 'de-002', 'de-010'],
  'ds-010': ['de-010', 'de-007'],
  'ds-011': ['de-001', 'de-006', 'de-009'],
  'ds-012': ['de-002', 'de-005']
};

// Dataset governance info
export const datasetGovernance = {
  'ds-001': {
    dataSteward: 'Budi Santoso',
    submittedDate: '5 Jan 2025',
    dataOwnerName: 'Direktorat Keuangan',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '8 Jan 2025'
  },
  'ds-002': {
    dataSteward: 'Ani Wijaya',
    submittedDate: '3 Jan 2025',
    dataOwnerName: 'Divisi Wealth Management',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '6 Jan 2025'
  },
  'ds-003': {
    dataSteward: 'Budi Santoso',
    submittedDate: '2 Jan 2025',
    dataOwnerName: 'Direktorat Keuangan',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '5 Jan 2025'
  },
  'ds-004': {
    dataSteward: 'Dewi Lestari',
    submittedDate: '4 Jan 2025',
    dataOwnerName: 'Divisi Kartu Kredit',
    metadataSpecialist: 'Rudi Hartono',
    approvedDate: '7 Jan 2025'
  },
  'ds-005': {
    dataSteward: 'Eko Prasetyo',
    submittedDate: '1 Jan 2025',
    dataOwnerName: 'Divisi Risk Management',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '4 Jan 2025'
  },
  'ds-006': {
    dataSteward: 'Fitri Handayani',
    submittedDate: '4 Jan 2025',
    dataOwnerName: 'Direktorat Operasional',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '7 Jan 2025'
  },
  'ds-007': {
    dataSteward: 'Hendra Gunawan',
    submittedDate: '3 Jan 2025',
    dataOwnerName: 'Divisi Digital Banking',
    metadataSpecialist: 'Rudi Hartono',
    approvedDate: '6 Jan 2025'
  },
  'ds-008': {
    dataSteward: 'Indah Permata',
    submittedDate: '30 Dec 2024',
    dataOwnerName: 'Divisi Customer Experience',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '3 Jan 2025'
  },
  'ds-009': {
    dataSteward: 'Joko Widodo',
    submittedDate: '4 Jan 2025',
    dataOwnerName: 'Divisi Corporate Banking',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '7 Jan 2025'
  },
  'ds-010': {
    dataSteward: 'Ani Wijaya',
    submittedDate: '2 Jan 2025',
    dataOwnerName: 'Divisi Treasury',
    metadataSpecialist: 'Rudi Hartono',
    approvedDate: '5 Jan 2025'
  },
  'ds-011': {
    dataSteward: 'Kartika Sari',
    submittedDate: '3 Jan 2025',
    dataOwnerName: 'Divisi Compliance',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '6 Jan 2025'
  },
  'ds-012': {
    dataSteward: 'Budi Santoso',
    submittedDate: '4 Jan 2025',
    dataOwnerName: 'Divisi Treasury',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '7 Jan 2025'
  }
};

// Dataset aliases
export const datasetAliases = {
  'ds-001': ['Daily_Finance_Dashboard', 'DFD', 'Fin_Daily'],
  'ds-002': ['Priority_Customers', 'VIP_Data', 'HighValue_Clients'],
  'ds-003': ['Monthly_Cashflow', 'MCF_Report', 'Cash_Flow'],
  'ds-004': ['CC_Transactions', 'CreditCard_Stream', 'RealTime_CC'],
  'ds-005': ['Credit_Scoring', 'Customer_Score', 'Risk_Score'],
  'ds-006': ['Branch_Performance', 'Regional_KPI', 'Branch_Analytics'],
  'ds-007': ['Digital_TX_Log', 'Online_Banking_Log', 'DigitalBanking_Logs'],
  'ds-008': ['Churn_Analysis', 'Customer_Retention', 'Attrition_Data'],
  'ds-009': ['Corporate_Accounts', 'Corp_Giro', 'Business_Accounts'],
  'ds-010': ['Investment_Portfolio', 'Deposit_Data', 'Treasury_Portfolio'],
  'ds-011': ['KYC_Records', 'Customer_Verification', 'Compliance_KYC'],
  'ds-012': ['Liquidity_Dashboard', 'Daily_Liquidity', 'Bank_Liquidity']
};

export const datasets = [
  {
    id: 'ds-001',
    name: 'Dashboard Keuangan Harian',
    definition: 'Dashboard komprehensif yang menampilkan metrik keuangan harian termasuk pendapatan, pengeluaran, dan arus kas untuk semua cabang',
    type: 'Dashboard',
    dataOwner: 'Direktorat Keuangan',
    confidentialityLevel: 'C2',
    lastUpdated: '15 Jan 2025'
  },
  {
    id: 'ds-002',
    name: 'Data Nasabah Prioritas',
    definition: 'Database lengkap nasabah prioritas dengan informasi profil, riwayat transaksi, dan preferensi layanan banking',
    type: 'Table',
    dataOwner: 'Divisi Wealth Management',
    confidentialityLevel: 'C4',
    lastUpdated: '14 Jan 2025'
  },
  {
    id: 'ds-003',
    name: 'Laporan Arus Kas Bulanan',
    definition: 'Laporan arus kas konsolidasi bulanan mencakup semua unit bisnis dan segmen operasional bank',
    type: 'Dashboard',
    dataOwner: 'Direktorat Keuangan',
    confidentialityLevel: 'C3',
    lastUpdated: '13 Jan 2025'
  },
  {
    id: 'ds-004',
    name: 'Transaksi Kartu Kredit Real-time',
    definition: 'Stream data real-time untuk semua transaksi kartu kredit dengan deteksi fraud terintegrasi',
    type: 'Table',
    dataOwner: 'Divisi Kartu Kredit',
    confidentialityLevel: 'C3',
    lastUpdated: '15 Jan 2025'
  },
  {
    id: 'ds-005',
    name: 'Skor Kredit Nasabah',
    definition: 'Model penilaian kredit dan scoring untuk semua aplikasi pinjaman dengan data historis 5 tahun',
    type: 'Table',
    dataOwner: 'Divisi Risk Management',
    confidentialityLevel: 'C4',
    lastUpdated: '12 Jan 2025'
  },
  {
    id: 'ds-006',
    name: 'Performa Cabang Regional',
    definition: 'Dashboard analitik performa semua cabang per region dengan KPI operasional dan finansial',
    type: 'Dashboard',
    dataOwner: 'Direktorat Operasional',
    confidentialityLevel: 'C2',
    lastUpdated: '15 Jan 2025'
  },
  {
    id: 'ds-007',
    name: 'Log Transaksi Digital Banking',
    definition: 'Log komprehensif semua transaksi melalui mobile banking dan internet banking',
    type: 'Table',
    dataOwner: 'Divisi Digital Banking',
    confidentialityLevel: 'C2',
    lastUpdated: '14 Jan 2025'
  },
  {
    id: 'ds-008',
    name: 'Analisis Churn Nasabah',
    definition: 'Model prediktif dan data historis untuk analisis churn rate nasabah dengan faktor-faktor penyebab',
    type: 'Dashboard',
    dataOwner: 'Divisi Customer Experience',
    confidentialityLevel: 'C2',
    lastUpdated: '11 Jan 2025'
  },
  {
    id: 'ds-009',
    name: 'Rekening Giro Korporat',
    definition: 'Data lengkap rekening giro untuk nasabah korporat dengan transaksi dan saldo real-time',
    type: 'Table',
    dataOwner: 'Divisi Corporate Banking',
    confidentialityLevel: 'C4',
    lastUpdated: '15 Jan 2025'
  },
  {
    id: 'ds-010',
    name: 'Deposit & Investasi Portfolio',
    definition: 'Database portfolio investasi dan deposito nasabah dengan valuasi dan performance tracking',
    type: 'Table',
    dataOwner: 'Divisi Treasury',
    confidentialityLevel: 'C3',
    lastUpdated: '13 Jan 2025'
  },
  {
    id: 'ds-011',
    name: 'KYC Verification Records',
    definition: 'Records verifikasi KYC (Know Your Customer) untuk semua nasabah baru dan update berkala',
    type: 'Table',
    dataOwner: 'Divisi Compliance',
    confidentialityLevel: 'C4',
    lastUpdated: '14 Jan 2025'
  },
  {
    id: 'ds-012',
    name: 'Laporan Likuiditas Harian',
    definition: 'Dashboard monitoring likuiditas bank secara real-time dengan rasio dan threshold regulatory',
    type: 'Dashboard',
    dataOwner: 'Divisi Treasury',
    confidentialityLevel: 'C3',
    lastUpdated: '15 Jan 2025'
  }
];

export const dataElements = [
  {
    id: 'de-001',
    name: 'Customer ID',
    definition: 'Unique identifier untuk setiap nasabah dalam sistem core banking',
    dataType: 'String',
    dataDomain: 'Customer',
    dataOwner: 'Divisi Customer Data',
    confidentialityLevel: 'C3',
    lastUpdated: '10 Jan 2025',
    // Extended fields for detail view
    aliases: ['CUST_ID', 'CustomerIdentifier', 'NasabahID'],
    example: 'CUST-2024-001234',
    category: 'Identifier',
    isPII: true,
    businessLogic: 'Generated automatically upon customer onboarding. Format: CUST-YYYY-NNNNNN where YYYY is year and NNNNNN is sequential number.',
    formulation: 'Concatenation of prefix "CUST", current year, and 6-digit sequential counter',
    length: '50',
    dataRetention: '10 years after account closure as per regulatory requirements'
  },
  {
    id: 'de-002',
    name: 'Account Balance',
    definition: 'Saldo rekening terkini dalam mata uang rupiah',
    dataType: 'Decimal',
    dataDomain: 'Operations',
    dataOwner: 'Direktorat Operasional',
    confidentialityLevel: 'C4',
    lastUpdated: '15 Jan 2025',
    aliases: ['BALANCE', 'CurrentBalance', 'SaldoRekening'],
    example: '15750000.50',
    category: 'Financial Metric',
    isPII: false,
    businessLogic: 'Real-time balance calculated from opening balance plus all credits minus all debits',
    formulation: 'Opening Balance + Sum(Credits) - Sum(Debits)',
    length: '18,2',
    dataRetention: '7 years for audit and compliance purposes'
  },
  {
    id: 'de-003',
    name: 'Transaction Timestamp',
    definition: 'Timestamp eksak saat transaksi diproses oleh sistem',
    dataType: 'DateTime',
    dataDomain: 'Operations',
    dataOwner: 'Divisi IT Operations',
    confidentialityLevel: 'C1',
    lastUpdated: '12 Jan 2025',
    aliases: ['TX_TIMESTAMP', 'TransactionTime', 'WaktuTransaksi'],
    example: '2025-01-15 14:32:45.123',
    category: 'Temporal',
    isPII: false,
    businessLogic: 'Captured at transaction commit time in UTC timezone',
    formulation: 'System timestamp at transaction commit (UTC)',
    length: 'DateTime',
    dataRetention: '5 years for transaction history and audit trail'
  },
  {
    id: 'de-004',
    name: 'Credit Score',
    definition: 'Skor kredit nasabah berdasarkan model internal bank (range 300-850)',
    dataType: 'Integer',
    dataDomain: 'Risk',
    dataOwner: 'Divisi Risk Management',
    confidentialityLevel: 'C4',
    lastUpdated: '14 Jan 2025',
    aliases: ['CREDIT_SCORE', 'RiskScore', 'SkorKredit'],
    example: '720',
    category: 'Risk Metric',
    isPII: false,
    businessLogic: 'Calculated monthly using proprietary scoring model based on payment history, credit utilization, account age, and other factors',
    formulation: 'Weighted average of: Payment History (35%), Credit Utilization (30%), Credit History Length (15%), New Credit (10%), Credit Mix (10%)',
    length: '3',
    dataRetention: '10 years for credit risk analysis and regulatory compliance'
  },
  {
    id: 'de-005',
    name: 'Branch Code',
    definition: 'Kode unik untuk identifikasi cabang bank (4 digit)',
    dataType: 'String',
    dataDomain: 'Operations',
    dataOwner: 'Direktorat Operasional',
    confidentialityLevel: 'C1',
    lastUpdated: '10 Jan 2025',
    aliases: ['BRANCH_CODE', 'BranchID', 'KodeCabang'],
    example: '0123',
    category: 'Reference Data',
    isPII: false,
    businessLogic: 'Assigned during branch setup. First 2 digits represent region, last 2 digits are sequential',
    formulation: 'Format: RRSS where RR=Region Code, SS=Sequential Number',
    length: '4',
    dataRetention: 'Permanent - master data'
  },
  {
    id: 'de-006',
    name: 'Email Address',
    definition: 'Alamat email utama nasabah untuk komunikasi dan notifikasi',
    dataType: 'String',
    dataDomain: 'Customer',
    dataOwner: 'Divisi Customer Data',
    confidentialityLevel: 'C3',
    lastUpdated: '13 Jan 2025',
    aliases: ['EMAIL', 'CustomerEmail', 'EmailNasabah'],
    example: 'customer@example.com',
    category: 'Contact Information',
    isPII: true,
    businessLogic: 'Validated during customer registration and can be updated through customer portal or branch',
    formulation: 'Standard email format validation (RFC 5322)',
    length: '255',
    dataRetention: '3 years after account closure'
  },
  {
    id: 'de-007',
    name: 'Loan Amount',
    definition: 'Jumlah pinjaman yang disetujui dalam rupiah',
    dataType: 'Decimal',
    dataDomain: 'Credit',
    dataOwner: 'Divisi Kredit',
    confidentialityLevel: 'C4',
    lastUpdated: '15 Jan 2025',
    aliases: ['LOAN_AMOUNT', 'ApprovedAmount', 'JumlahPinjaman'],
    example: '500000000.00',
    category: 'Financial Metric',
    isPII: false,
    businessLogic: 'Approved loan amount after credit assessment and approval workflow',
    formulation: 'Minimum(Requested Amount, Maximum Approved Based on Credit Score)',
    length: '18,2',
    dataRetention: '10 years after loan closure'
  },
  {
    id: 'de-008',
    name: 'Product Type',
    definition: 'Jenis produk banking (savings, checking, loan, credit_card, etc.)',
    dataType: 'String',
    dataDomain: 'Product',
    dataOwner: 'Divisi Product Management',
    confidentialityLevel: 'C1',
    lastUpdated: '11 Jan 2025',
    aliases: ['PRODUCT_TYPE', 'ProductCategory', 'JenisProduk'],
    example: 'savings',
    category: 'Reference Data',
    isPII: false,
    businessLogic: 'Predefined product types from product catalog',
    formulation: 'Enum: [savings, checking, loan, credit_card, deposit, investment]',
    length: '50',
    dataRetention: 'Permanent - reference data'
  },
  {
    id: 'de-009',
    name: 'KYC Status',
    definition: 'Status verifikasi KYC nasabah (verified, pending, expired)',
    dataType: 'String',
    dataDomain: 'Compliance',
    dataOwner: 'Divisi Compliance',
    confidentialityLevel: 'C3',
    lastUpdated: '14 Jan 2025',
    aliases: ['KYC_STATUS', 'VerificationStatus', 'StatusKYC'],
    example: 'verified',
    category: 'Compliance Status',
    isPII: false,
    businessLogic: 'Updated based on document verification workflow. Expires after 2 years and requires re-verification',
    formulation: 'Enum: [pending, verified, expired, rejected]',
    length: '20',
    dataRetention: '10 years for compliance audit'
  },
  {
    id: 'de-010',
    name: 'Monthly Income',
    definition: 'Pendapatan bulanan nasabah yang dilaporkan saat aplikasi',
    dataType: 'Decimal',
    dataDomain: 'Customer',
    dataOwner: 'Divisi Customer Data',
    confidentialityLevel: 'C4',
    lastUpdated: '13 Jan 2025',
    aliases: ['MONTHLY_INCOME', 'CustomerIncome', 'PendapatanBulanan'],
    example: '25000000.00',
    category: 'Financial Metric',
    isPII: true,
    businessLogic: 'Self-reported during application, verified against supporting documents',
    formulation: 'Average of last 3 months salary slips or business income statements',
    length: '18,2',
    dataRetention: '7 years for credit assessment records'
  },
  {
    id: 'de-011',
    name: 'Risk Rating',
    definition: 'Rating risiko nasabah (low, medium, high)',
    dataType: 'String',
    dataDomain: 'Risk',
    dataOwner: 'Divisi Risk Management',
    confidentialityLevel: 'C3',
    lastUpdated: '15 Jan 2025',
    aliases: ['RISK_RATING', 'CustomerRisk', 'RatingRisiko'],
    example: 'medium',
    category: 'Risk Metric',
    isPII: false,
    businessLogic: 'Derived from credit score, transaction patterns, and external credit bureau data',
    formulation: 'If Credit_Score > 700: "low", 500-700: "medium", <500: "high"',
    length: '10',
    dataRetention: '10 years for risk management analysis'
  },
  {
    id: 'de-012',
    name: 'Mobile Number',
    definition: 'Nomor telepon mobile nasabah untuk OTP dan notifikasi',
    dataType: 'String',
    dataDomain: 'Customer',
    dataOwner: 'Divisi Customer Data',
    confidentialityLevel: 'C3',
    lastUpdated: '12 Jan 2025',
    aliases: ['MOBILE_NO', 'PhoneNumber', 'NomorHP'],
    example: '+628123456789',
    category: 'Contact Information',
    isPII: true,
    businessLogic: 'Validated during registration. Used for 2FA and transaction notifications',
    formulation: 'E.164 format: +[country code][number]',
    length: '20',
    dataRetention: '3 years after account closure'
  }
];

// Combined search data
export const searchData = [
  ...datasets.map(item => ({ ...item, itemType: 'Dataset' })),
  ...dataElements.map(item => ({ ...item, itemType: 'Data Element' }))
];

// Statistics
export const getUniqueDataDomainsCount = () => {
  const uniqueDomains = [...new Set(dataElements.map(item => item.dataDomain))];
  return uniqueDomains.length;
};

// Data Element Entity Relationships
export const dataElementRelationships = {
  'de-001': [
    { entityId: 'ds-002', entityName: 'Data Nasabah Prioritas', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'ds-007', entityName: 'Log Transaksi Digital Banking', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'ds-009', entityName: 'Rekening Giro Korporat', entityType: 'Dataset', relationshipType: 'Is Part Of' }
  ],
  'de-002': [
    { entityId: 'ds-001', entityName: 'Dashboard Keuangan Harian', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'ds-009', entityName: 'Rekening Giro Korporat', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'de-007', entityName: 'Loan Amount', entityType: 'Data Element', relationshipType: 'Is Derived From' }
  ],
  'de-003': [
    { entityId: 'ds-001', entityName: 'Dashboard Keuangan Harian', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'ds-004', entityName: 'Transaksi Kartu Kredit Real-time', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'ds-007', entityName: 'Log Transaksi Digital Banking', entityType: 'Dataset', relationshipType: 'Is Part Of' }
  ],
  'de-004': [
    { entityId: 'ds-005', entityName: 'Skor Kredit Nasabah', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'de-011', entityName: 'Risk Rating', entityType: 'Data Element', relationshipType: 'Contains' },
    { entityId: 'de-010', entityName: 'Monthly Income', entityType: 'Data Element', relationshipType: 'Is Derived From' }
  ],
  'de-005': [
    { entityId: 'ds-001', entityName: 'Dashboard Keuangan Harian', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'ds-006', entityName: 'Performa Cabang Regional', entityType: 'Dataset', relationshipType: 'Is Part Of' }
  ],
  'de-006': [
    { entityId: 'ds-002', entityName: 'Data Nasabah Prioritas', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'ds-007', entityName: 'Log Transaksi Digital Banking', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'de-001', entityName: 'Customer ID', entityType: 'Data Element', relationshipType: 'References' }
  ],
  'de-007': [
    { entityId: 'ds-004', entityName: 'Transaksi Kartu Kredit Real-time', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'ds-005', entityName: 'Skor Kredit Nasabah', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'de-002', entityName: 'Account Balance', entityType: 'Data Element', relationshipType: 'Is Derived From' }
  ],
  'de-008': [
    { entityId: 'ds-002', entityName: 'Data Nasabah Prioritas', entityType: 'Dataset', relationshipType: 'Is Part Of' }
  ],
  'de-009': [
    { entityId: 'ds-011', entityName: 'KYC Verification Records', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'de-001', entityName: 'Customer ID', entityType: 'Data Element', relationshipType: 'References' }
  ],
  'de-010': [
    { entityId: 'ds-002', entityName: 'Data Nasabah Prioritas', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'ds-010', entityName: 'Deposit & Investasi Portfolio', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'de-004', entityName: 'Credit Score', entityType: 'Data Element', relationshipType: 'Contains' }
  ],
  'de-011': [
    { entityId: 'ds-008', entityName: 'Analisis Churn Nasabah', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'de-004', entityName: 'Credit Score', entityType: 'Data Element', relationshipType: 'Is Derived From' }
  ],
  'de-012': [
    { entityId: 'ds-002', entityName: 'Data Nasabah Prioritas', entityType: 'Dataset', relationshipType: 'Is Part Of' },
    { entityId: 'de-001', entityName: 'Customer ID', entityType: 'Data Element', relationshipType: 'References' }
  ]
};

// Data Element Operational Metadata
export const dataElementOperationalMetadata = {
  'de-001': {
    backupCriteria: 'Daily incremental backup at 2:00 AM WIB. Full backup every Sunday at 1:00 AM WIB. Critical customer identifiers stored in multiple geographic locations.',
    restoreCriteria: 'Recovery Time Objective (RTO): 4 hours. Recovery Point Objective (RPO): 1 hour. Restore from nearest backup location based on data center availability.',
    logsCriteria: 'All access and modifications logged with timestamp, user ID, and action type. Logs retained for 5 years. Suspicious access patterns trigger automated alerts.',
    slaRules: 'Availability: 99.95%. Read latency: <50ms (p95). Write latency: <100ms (p95). Data consistency: Strong consistency required across all replicas.'
  },
  'de-002': {
    backupCriteria: 'Real-time replication to secondary datacenter. Point-in-time recovery enabled with 5-minute granularity. Transaction log backup every 15 minutes.',
    restoreCriteria: 'RTO: 2 hours for critical financial data. RPO: 5 minutes. Requires dual approval from Data Custodian and Risk Manager for restoration.',
    logsCriteria: 'All balance changes logged with complete audit trail including before/after values, transaction reference, and approver details. Retained for 10 years.',
    slaRules: 'Availability: 99.99%. Balance calculation accuracy: 100%. Real-time sync latency: <1 second. Data validation checks run every hour.'
  },
  'de-003': {
    backupCriteria: 'Continuous archival to cold storage after 90 days. Hot storage maintains last 90 days for query performance. Compressed archives retained for 7 years.',
    restoreCriteria: 'RTO: 24 hours for archived data. RPO: Real-time for active transactions. Restore from cold storage requires business justification and approval.',
    logsCriteria: 'Transaction timestamps are immutable. Any system clock adjustments logged separately. Timestamp drift monitored and alerted if exceeds 100ms.',
    slaRules: 'Timestamp accuracy: ±10ms from NTP source. Write latency: <20ms (p99). Clock synchronization check every 5 minutes. 99.99% uptime requirement.'
  },
  'de-004': {
    backupCriteria: 'Weekly backup after score recalculation. Historical scores archived monthly. Scoring model parameters backed up with version control.',
    restoreCriteria: 'RTO: 24 hours. RPO: 1 week. Restoration requires validation that scoring model version matches backup date. Manual verification required.',
    logsCriteria: 'Score changes logged with calculation inputs, model version, and timestamp. Logs include data quality checks. Audit trail retained for 10 years.',
    slaRules: 'Score calculation completion: 98% within 4 hours of month-end. Model accuracy: >95% validation against external bureau. Monthly model drift monitoring required.'
  },
  'de-005': {
    backupCriteria: 'Master data backup daily at 3:00 AM WIB. Changes to branch codes require change management approval. Historical mappings preserved indefinitely.',
    restoreCriteria: 'RTO: 8 hours. RPO: 24 hours. Restore requires verification that branch operations are not impacted. Coordination with branch network team mandatory.',
    logsCriteria: 'All branch code assignments and changes logged. Includes approval chain, effective date, and reason for change. Logs never deleted (permanent retention).',
    slaRules: 'Data accuracy: 100% - no tolerance for incorrect branch codes. Lookup latency: <10ms. Changes synchronized to all systems within 1 hour.'
  },
  'de-006': {
    backupCriteria: 'Daily backup with encryption at rest. Email addresses hashed in backup for privacy. Backup retention aligned with data retention policy (3 years post-closure).',
    restoreCriteria: 'RTO: 12 hours. RPO: 24 hours. Restoration requires customer consent verification. Data protection officer approval required for bulk restore operations.',
    logsCriteria: 'Email validation attempts logged. Failed deliveries tracked. Customer updates to email logged with timestamp and verification method (OTP/branch/call center).',
    slaRules: 'Email validation: <5 seconds. Delivery notification tracking: 99.5%. Bounce rate monitoring: alerts if >2%. Spam filter compliance: 99.9%.'
  },
  'de-007': {
    backupCriteria: 'Real-time replication for approved loans. Transaction log backup every 10 minutes. Approved amounts immutable after disbursement (append-only architecture).',
    restoreCriteria: 'RTO: 4 hours. RPO: 10 minutes. Restore requires credit risk manager approval. Historical loan amounts cannot be modified, only annotated.',
    logsCriteria: 'Loan approval workflow fully logged including credit committee decision, approval limits, and conditions. Logs retained for 10 years per lending regulations.',
    slaRules: 'Data availability: 99.95%. Loan amount accuracy: 100%. Disbursement processing: <2 hours after final approval. Audit trail completeness: 100%.'
  },
  'de-008': {
    backupCriteria: 'Master data backup daily. Product type taxonomy changes require product committee approval. Version history maintained for product evolution tracking.',
    restoreCriteria: 'RTO: 8 hours. RPO: 24 hours. Restore from versioned master data. Impact analysis required if product types changed since backup date.',
    logsCriteria: 'Product type assignments logged. Changes to product taxonomy logged with business justification. Cross-reference validation with product catalog.',
    slaRules: 'Referential integrity: 100% - all product types must exist in master catalog. Lookup latency: <10ms. New product type availability: <1 hour after approval.'
  },
  'de-009': {
    backupCriteria: 'Daily encrypted backup. KYC verification documents backed up separately in secure vault. Status changes backed up in real-time to audit database.',
    restoreCriteria: 'RTO: 8 hours. RPO: 1 hour. Restore requires compliance officer approval. KYC status restoration must include verification document validation.',
    logsCriteria: 'All KYC status changes logged with verifier identity, documents checked, and verification method. Expired status transitions automated and logged. 10-year retention.',
    slaRules: 'Status update latency: <5 minutes after verification. Expiry check frequency: Daily at 1:00 AM. Renewal notification: 30 days before expiry. Accuracy: 100%.'
  },
  'de-010': {
    backupCriteria: 'Daily encrypted backup. Income documents backed up with reference linking. Backup retention follows credit assessment record retention (7 years).',
    restoreCriteria: 'RTO: 24 hours. RPO: 24 hours. Restore requires verification that supporting documents match restored values. Privacy officer notification required.',
    logsCriteria: 'Income updates logged with source (self-reported, verified, updated). Document verification status logged. Customer consent for income verification logged.',
    slaRules: 'Verification processing: <48 hours. Data accuracy target: 95% match with supporting documents. Re-verification cycle: Every 2 years for active customers.'
  },
  'de-011': {
    backupCriteria: 'Weekly backup after risk rating batch job. Rating model parameters backed up with version control. Historical ratings archived monthly for trend analysis.',
    restoreCriteria: 'RTO: 24 hours. RPO: 7 days. Restore requires risk model version validation. Rating recalculation may be required if model version differs.',
    logsCriteria: 'Rating changes logged with input factors, model version, and calculation timestamp. Manual overrides logged with risk manager approval and justification.',
    slaRules: 'Rating calculation: Weekly batch completion <6 hours. Model drift monitoring: Monthly. Alert on >10% rating distribution change. Historical trend analysis: Quarterly.'
  },
  'de-012': {
    backupCriteria: 'Daily encrypted backup. Mobile numbers hashed in backup. SMS delivery logs backed up for 6 months. Backup retention follows contact data policy (3 years).',
    restoreCriteria: 'RTO: 12 hours. RPO: 24 hours. Restore requires customer verification via alternate channel. Data protection officer approval for bulk operations.',
    logsCriteria: 'OTP generation and validation logged. SMS delivery status logged. Number verification attempts logged. Customer updates logged with verification method.',
    slaRules: 'OTP delivery: 95% within 30 seconds. Number validation: <5 seconds. Carrier failure handling: Automatic retry with backup carrier. Bounce rate monitoring: <1%.'
  }
};

// Data Element Governance Information
export const dataElementGovernance = {
  'de-001': {
    dataSteward: 'Ani Wijaya',
    submittedDate: '3 Jan 2025',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '5 Jan 2025',
    dataCustodian: 'Rudi Hartono',
    dataOwnerDivision: 'Divisi Customer Data',
    dataProducerDivision: 'Divisi IT Core Banking'
  },
  'de-002': {
    dataSteward: 'Budi Santoso',
    submittedDate: '4 Jan 2025',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '6 Jan 2025',
    dataCustodian: 'Eko Prasetyo',
    dataOwnerDivision: 'Direktorat Operasional',
    dataProducerDivision: 'Divisi Core Banking Operations'
  },
  'de-003': {
    dataSteward: 'Dewi Lestari',
    submittedDate: '2 Jan 2025',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '4 Jan 2025',
    dataCustodian: 'Joko Widodo',
    dataOwnerDivision: 'Divisi IT Operations',
    dataProducerDivision: 'Divisi Transaction Processing'
  },
  'de-004': {
    dataSteward: 'Eko Prasetyo',
    submittedDate: '5 Jan 2025',
    metadataSpecialist: 'Rudi Hartono',
    approvedDate: '7 Jan 2025',
    dataCustodian: 'Kartika Sari',
    dataOwnerDivision: 'Divisi Risk Management',
    dataProducerDivision: 'Divisi Credit Risk Analytics'
  },
  'de-005': {
    dataSteward: 'Fitri Handayani',
    submittedDate: '3 Jan 2025',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '5 Jan 2025',
    dataCustodian: 'Hendra Gunawan',
    dataOwnerDivision: 'Direktorat Operasional',
    dataProducerDivision: 'Divisi Branch Network'
  },
  'de-006': {
    dataSteward: 'Ani Wijaya',
    submittedDate: '4 Jan 2025',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '6 Jan 2025',
    dataCustodian: 'Indah Permata',
    dataOwnerDivision: 'Divisi Customer Data',
    dataProducerDivision: 'Divisi Customer Onboarding'
  },
  'de-007': {
    dataSteward: 'Hendra Gunawan',
    submittedDate: '5 Jan 2025',
    metadataSpecialist: 'Rudi Hartono',
    approvedDate: '7 Jan 2025',
    dataCustodian: 'Budi Santoso',
    dataOwnerDivision: 'Divisi Kredit',
    dataProducerDivision: 'Divisi Loan Origination'
  },
  'de-008': {
    dataSteward: 'Indah Permata',
    submittedDate: '2 Jan 2025',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '4 Jan 2025',
    dataCustodian: 'Dewi Lestari',
    dataOwnerDivision: 'Divisi Product Management',
    dataProducerDivision: 'Divisi Product Development'
  },
  'de-009': {
    dataSteward: 'Kartika Sari',
    submittedDate: '4 Jan 2025',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '6 Jan 2025',
    dataCustodian: 'Ani Wijaya',
    dataOwnerDivision: 'Divisi Compliance',
    dataProducerDivision: 'Divisi KYC Operations'
  },
  'de-010': {
    dataSteward: 'Ani Wijaya',
    submittedDate: '3 Jan 2025',
    metadataSpecialist: 'Rudi Hartono',
    approvedDate: '5 Jan 2025',
    dataCustodian: 'Eko Prasetyo',
    dataOwnerDivision: 'Divisi Customer Data',
    dataProducerDivision: 'Divisi Credit Assessment'
  },
  'de-011': {
    dataSteward: 'Eko Prasetyo',
    submittedDate: '5 Jan 2025',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '7 Jan 2025',
    dataCustodian: 'Joko Widodo',
    dataOwnerDivision: 'Divisi Risk Management',
    dataProducerDivision: 'Divisi Risk Analytics'
  },
  'de-012': {
    dataSteward: 'Ani Wijaya',
    submittedDate: '3 Jan 2025',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '5 Jan 2025',
    dataCustodian: 'Fitri Handayani',
    dataOwnerDivision: 'Divisi Customer Data',
    dataProducerDivision: 'Divisi Customer Service'
  }
};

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