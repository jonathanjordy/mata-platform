// Mock data for the Marketplace module. Only index.js reads this file.

export const marketplaceData = [
  {
    id: 'mp-001',
    title: 'Monthly Loan Performance',
    type: 'Table',
    description: 'Comprehensive monthly snapshot of loan portfolio performance including delinquency rates, prepayment speeds, default probabilities, and recovery metrics across all lending products.',
    owner: 'Risk Dept',
    confidentiality: 'C3-Confidential',
    requests: 150
  },
  {
    id: 'mp-002',
    title: 'High Net Worth Customers',
    type: 'Report',
    description: 'Profiling data for high-net-worth individual customers including asset allocation, investment preferences, relationship tenure, and wallet share analysis.',
    owner: 'Wealth Mgmt',
    confidentiality: 'C4-Restricted',
    requests: 89
  },
  {
    id: 'mp-003',
    title: 'Branch Transaction Logs',
    type: 'Table',
    description: 'Detailed transactional records from all branch offices covering teller operations, cash movements, foreign exchange, and over-the-counter services.',
    owner: 'Operations',
    confidentiality: 'C2-Internal',
    requests: 312
  },
  {
    id: 'mp-004',
    title: 'Credit Scoring Model Input',
    type: 'Dataset',
    description: 'Feature-engineered dataset used as input for the bank\'s credit scoring models. Includes demographic, behavioral, and bureau data variables.',
    owner: 'Risk Dept',
    confidentiality: 'C3-Confidential',
    requests: 204
  },
  {
    id: 'mp-005',
    title: 'Daily Treasury Report',
    type: 'Report',
    description: 'End-of-day treasury position report covering liquidity ratios, interest rate exposure, bond portfolio valuation, and interbank lending positions.',
    owner: 'Treasury',
    confidentiality: 'C3-Confidential',
    requests: 67
  },
  {
    id: 'mp-006',
    title: 'KYC Compliance Dataset',
    type: 'Dataset',
    description: 'Customer due diligence records including identity verification status, risk classification, PEP screening results, and sanctions list matching outcomes.',
    owner: 'Compliance',
    confidentiality: 'C4-Restricted',
    requests: 128
  },
  {
    id: 'mp-007',
    title: 'Digital Channel Analytics',
    type: 'Table',
    description: 'Aggregated user behavior data from mobile banking and internet banking platforms including session metrics, feature adoption, and conversion funnels.',
    owner: 'Digital Banking',
    confidentiality: 'C2-Internal',
    requests: 275
  },
  {
    id: 'mp-008',
    title: 'Trade Finance Portfolio',
    type: 'Report',
    description: 'Letters of credit, bank guarantees, and documentary collection records with counterparty exposure, tenor analysis, and country risk breakdowns.',
    owner: 'Trade Finance',
    confidentiality: 'C3-Confidential',
    requests: 43
  },
  {
    id: 'mp-009',
    title: 'Fraud Detection Signals',
    type: 'Dataset',
    description: 'Real-time and batch fraud indicator signals derived from transaction monitoring systems, device fingerprinting, and behavioral anomaly detection engines.',
    owner: 'Fraud Ops',
    confidentiality: 'C4-Restricted',
    requests: 186
  },
  {
    id: 'mp-010',
    title: 'Interbank Settlement Ledger',
    type: 'Table',
    description: 'Daily settlement records for interbank transfers including RTGS, SKN, and BI-FAST payment rails with reconciliation status and exception flags.',
    owner: 'Payment Ops',
    confidentiality: 'C3-Confidential',
    requests: 94
  },
  {
    id: 'mp-011',
    title: 'Customer Churn Prediction',
    type: 'Dataset',
    description: 'Machine learning feature set for predicting customer attrition across savings, current account, and time deposit products with 90-day lookahead windows.',
    owner: 'Data Science',
    confidentiality: 'C2-Internal',
    requests: 221
  },
  {
    id: 'mp-012',
    title: 'Regulatory Capital Report',
    type: 'Report',
    description: 'Basel III/IV regulatory capital adequacy reports covering CET1 ratios, risk-weighted assets, leverage ratios, and liquidity coverage metrics submitted to OJK.',
    owner: 'Finance',
    confidentiality: 'C4-Restricted',
    requests: 57
  },
  {
    id: 'mp-013',
    title: 'ATM Network Telemetry',
    type: 'Table',
    description: 'Operational telemetry from the entire ATM fleet including uptime metrics, cash levels, transaction volumes, error codes, and maintenance schedules.',
    owner: 'Channel Ops',
    confidentiality: 'C2-Internal',
    requests: 163
  },
  {
    id: 'mp-014',
    title: 'Mortgage Portfolio Analytics',
    type: 'Report',
    description: 'Detailed analytics on the mortgage book including LTV distributions, prepayment curves, geographic concentration risk, and collateral valuation trends.',
    owner: 'Consumer Lending',
    confidentiality: 'C3-Confidential',
    requests: 112
  }
];
