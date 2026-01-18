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