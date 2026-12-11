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
