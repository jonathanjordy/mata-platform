// Mock data for the Business Metadata module. Only index.js reads this file.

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
    submittedBy: 'Rizky Ramadhan',
    submittedByDivision: 'Direktorat Keuangan',
    dataSteward: 'Budi Santoso',
    submittedDate: '5 Jan 2025',
    dataOwnerName: 'Ratna Kusuma',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '8 Jan 2025'
  },
  'ds-002': {
    submittedBy: 'Putri Amelia',
    submittedByDivision: 'Divisi Wealth Management',
    dataSteward: 'Ani Wijaya',
    submittedDate: '3 Jan 2025',
    dataOwnerName: 'Agus Setiawan',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '6 Jan 2025'
  },
  'ds-003': {
    submittedBy: 'Rizky Ramadhan',
    submittedByDivision: 'Direktorat Keuangan',
    dataSteward: 'Budi Santoso',
    submittedDate: '2 Jan 2025',
    dataOwnerName: 'Ratna Kusuma',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '5 Jan 2025'
  },
  'ds-004': {
    submittedBy: 'Galih Pratama',
    submittedByDivision: 'Divisi Kartu Kredit',
    dataSteward: 'Dewi Lestari',
    submittedDate: '4 Jan 2025',
    dataOwnerName: 'Maya Anggraini',
    metadataSpecialist: 'Rudi Hartono',
    approvedDate: '7 Jan 2025'
  },
  'ds-005': {
    submittedBy: 'Nurul Aini',
    submittedByDivision: 'Divisi Risk Management',
    dataSteward: 'Eko Prasetyo',
    submittedDate: '1 Jan 2025',
    dataOwnerName: 'Bambang Susilo',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '4 Jan 2025'
  },
  'ds-006': {
    submittedBy: 'Arif Nugroho',
    submittedByDivision: 'Direktorat Operasional',
    dataSteward: 'Fitri Handayani',
    submittedDate: '4 Jan 2025',
    dataOwnerName: 'Yusuf Hidayat',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '7 Jan 2025'
  },
  'ds-007': {
    submittedBy: 'Citra Maharani',
    submittedByDivision: 'Divisi IT Operations',
    dataSteward: 'Hendra Gunawan',
    submittedDate: '3 Jan 2025',
    dataOwnerName: 'Linda Halim',
    metadataSpecialist: 'Rudi Hartono',
    approvedDate: '6 Jan 2025'
  },
  'ds-008': {
    submittedBy: 'Wahyu Saputra',
    submittedByDivision: 'Divisi Customer Experience',
    dataSteward: 'Indah Permata',
    submittedDate: '30 Dec 2024',
    dataOwnerName: 'Nadia Putri',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '3 Jan 2025'
  },
  'ds-009': {
    submittedBy: 'Melati Puspita',
    submittedByDivision: 'Divisi Corporate Banking',
    dataSteward: 'Joko Widodo',
    submittedDate: '4 Jan 2025',
    dataOwnerName: 'Surya Wibowo',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '7 Jan 2025'
  },
  'ds-010': {
    submittedBy: 'Fajar Siregar',
    submittedByDivision: 'Divisi Treasury',
    dataSteward: 'Ani Wijaya',
    submittedDate: '2 Jan 2025',
    dataOwnerName: 'Diana Sutanto',
    metadataSpecialist: 'Rudi Hartono',
    approvedDate: '5 Jan 2025'
  },
  'ds-011': {
    submittedBy: 'Sari Utami',
    submittedByDivision: 'Divisi Compliance',
    dataSteward: 'Kartika Sari',
    submittedDate: '3 Jan 2025',
    dataOwnerName: 'Teguh Santosa',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '6 Jan 2025'
  },
  'ds-012': {
    submittedBy: 'Fajar Siregar',
    submittedByDivision: 'Divisi Treasury',
    dataSteward: 'Budi Santoso',
    submittedDate: '4 Jan 2025',
    dataOwnerName: 'Diana Sutanto',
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
    submittedBy: 'Lestari Ningsih',
    submittedByDivision: 'Divisi Customer Data',
    dataSteward: 'Ani Wijaya',
    submittedDate: '3 Jan 2025',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '5 Jan 2025',
    dataOwnerName: 'Dian Safitri',
    dataProducerDivision: 'Divisi IT Core Banking'
  },
  'de-002': {
    submittedBy: 'Arif Nugroho',
    submittedByDivision: 'Direktorat Operasional',
    dataSteward: 'Budi Santoso',
    submittedDate: '4 Jan 2025',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '6 Jan 2025',
    dataOwnerName: 'Yusuf Hidayat',
    dataProducerDivision: 'Divisi Core Banking Operations'
  },
  'de-003': {
    submittedBy: 'Citra Maharani',
    submittedByDivision: 'Divisi IT Operations',
    dataSteward: 'Dewi Lestari',
    submittedDate: '2 Jan 2025',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '4 Jan 2025',
    dataOwnerName: 'Reza Firmansyah',
    dataProducerDivision: 'Divisi Transaction Processing'
  },
  'de-004': {
    submittedBy: 'Nurul Aini',
    submittedByDivision: 'Divisi Risk Management',
    dataSteward: 'Eko Prasetyo',
    submittedDate: '5 Jan 2025',
    metadataSpecialist: 'Rudi Hartono',
    approvedDate: '7 Jan 2025',
    dataOwnerName: 'Bambang Susilo',
    dataProducerDivision: 'Divisi Credit Risk Analytics'
  },
  'de-005': {
    submittedBy: 'Arif Nugroho',
    submittedByDivision: 'Direktorat Operasional',
    dataSteward: 'Fitri Handayani',
    submittedDate: '3 Jan 2025',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '5 Jan 2025',
    dataOwnerName: 'Yusuf Hidayat',
    dataProducerDivision: 'Divisi Branch Network'
  },
  'de-006': {
    submittedBy: 'Lestari Ningsih',
    submittedByDivision: 'Divisi Customer Data',
    dataSteward: 'Ani Wijaya',
    submittedDate: '4 Jan 2025',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '6 Jan 2025',
    dataOwnerName: 'Dian Safitri',
    dataProducerDivision: 'Divisi Customer Onboarding'
  },
  'de-007': {
    submittedBy: 'Bayu Prakoso',
    submittedByDivision: 'Divisi Kredit',
    dataSteward: 'Hendra Gunawan',
    submittedDate: '5 Jan 2025',
    metadataSpecialist: 'Rudi Hartono',
    approvedDate: '7 Jan 2025',
    dataOwnerName: 'Hana Wijayanti',
    dataProducerDivision: 'Divisi Loan Origination'
  },
  'de-008': {
    submittedBy: 'Vina Kartika',
    submittedByDivision: 'Divisi Product Management',
    dataSteward: 'Indah Permata',
    submittedDate: '2 Jan 2025',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '4 Jan 2025',
    dataOwnerName: 'Irfan Maulana',
    dataProducerDivision: 'Divisi Product Development'
  },
  'de-009': {
    submittedBy: 'Sari Utami',
    submittedByDivision: 'Divisi Compliance',
    dataSteward: 'Kartika Sari',
    submittedDate: '4 Jan 2025',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '6 Jan 2025',
    dataOwnerName: 'Teguh Santosa',
    dataProducerDivision: 'Divisi KYC Operations'
  },
  'de-010': {
    submittedBy: 'Bayu Prakoso',
    submittedByDivision: 'Divisi Kredit',
    dataSteward: 'Ani Wijaya',
    submittedDate: '3 Jan 2025',
    metadataSpecialist: 'Rudi Hartono',
    approvedDate: '5 Jan 2025',
    dataOwnerName: 'Dian Safitri',
    dataProducerDivision: 'Divisi Credit Assessment'
  },
  'de-011': {
    submittedBy: 'Nurul Aini',
    submittedByDivision: 'Divisi Risk Management',
    dataSteward: 'Eko Prasetyo',
    submittedDate: '5 Jan 2025',
    metadataSpecialist: 'Siti Rahayu',
    approvedDate: '7 Jan 2025',
    dataOwnerName: 'Bambang Susilo',
    dataProducerDivision: 'Divisi Risk Analytics'
  },
  'de-012': {
    submittedBy: 'Lestari Ningsih',
    submittedByDivision: 'Divisi Customer Data',
    dataSteward: 'Ani Wijaya',
    submittedDate: '3 Jan 2025',
    metadataSpecialist: 'Ahmad Fauzi',
    approvedDate: '5 Jan 2025',
    dataOwnerName: 'Dian Safitri',
    dataProducerDivision: 'Divisi Customer Service'
  }
};

// Divisions that can own data. The names are placeholders.
export const divisions = [
  { name: 'Direktorat Keuangan', dataSteward: 'Budi Santoso', dataOwner: 'Ratna Kusuma' },
  { name: 'Direktorat Operasional', dataSteward: 'Fitri Handayani', dataOwner: 'Yusuf Hidayat' },
  { name: 'Divisi Compliance', dataSteward: 'Kartika Sari', dataOwner: 'Teguh Santosa' },
  { name: 'Divisi Corporate Banking', dataSteward: 'Joko Widodo', dataOwner: 'Surya Wibowo' },
  { name: 'Divisi Customer Data', dataSteward: 'Ani Wijaya', dataOwner: 'Dian Safitri' },
  { name: 'Divisi Customer Experience', dataSteward: 'Indah Permata', dataOwner: 'Nadia Putri' },
  { name: 'Divisi Digital Banking', dataSteward: 'Hendra Gunawan', dataOwner: 'Linda Halim' },
  { name: 'Divisi IT Operations', dataSteward: 'Dewi Lestari', dataOwner: 'Reza Firmansyah' },
  { name: 'Divisi Kartu Kredit', dataSteward: 'Dewi Lestari', dataOwner: 'Maya Anggraini' },
  { name: 'Divisi Kredit', dataSteward: 'Hendra Gunawan', dataOwner: 'Hana Wijayanti' },
  { name: 'Divisi Product Management', dataSteward: 'Indah Permata', dataOwner: 'Irfan Maulana' },
  { name: 'Divisi Risk Management', dataSteward: 'Eko Prasetyo', dataOwner: 'Bambang Susilo' },
  { name: 'Divisi Treasury', dataSteward: 'Ani Wijaya', dataOwner: 'Diana Sutanto' },
  { name: 'Divisi Wealth Management', dataSteward: 'Ani Wijaya', dataOwner: 'Agus Setiawan' },
];
