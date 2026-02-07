import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { ArrowLeft, Search, Settings, Link2 } from 'lucide-react';

const tableDetailData = {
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

const dbLogos = {
  postgresql: { label: 'PostgreSQL', color: 'bg-blue-100 text-blue-800 border-blue-200', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg' },
  mssql: { label: 'Microsoft SQL Server', color: 'bg-red-50 text-red-700 border-red-200', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/microsoftsqlserver/microsoftsqlserver-plain.svg' },
  oracle: { label: 'Oracle Database', color: 'bg-orange-50 text-orange-700 border-orange-200', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/oracle/oracle-original.svg' },
};

const attributeData = [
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

const profilingData = [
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

const tabs = ['Attribute', 'Data Sample', 'Profiling', 'Data Quality', 'Lineage', 'General Information'];

const ProgressBar = ({ value }) => (
  <div className="flex items-center gap-2 min-w-[120px]">
    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full bg-[#A7D129] transition-all"
        style={{ width: `${value}%` }}
      />
    </div>
    <span className="text-xs text-gray-600 w-10 text-right">{value}%</span>
  </div>
);

const TableDetail = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('Attribute');
  const [attrSearch, setAttrSearch] = useState('');
  const [profileToggle, setProfileToggle] = useState('column');

  const detail = tableDetailData[id] || { name: id, source: 'unknown' };

  const filteredAttrs = attributeData.filter(a =>
    a.name.toLowerCase().includes(attrSearch.toLowerCase()) ||
    a.description.toLowerCase().includes(attrSearch.toLowerCase())
  );

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50/50" data-testid="table-detail-page">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Back Button */}
          <div className="mb-6">
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all"
              data-testid="back-to-catalog"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Data Catalog
            </Link>
          </div>

          {/* Header */}
          <div className="mb-1">
            <p className="text-xs text-gray-400 font-mono mb-1">{detail.source}</p>
            <h1 className="text-3xl font-bold text-[#1A1A1A]" data-testid="table-detail-title">{detail.name}</h1>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-gray-200 mt-6 mb-8">
            <div className="flex gap-8" data-testid="table-detail-tabs">
              {tabs.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 text-sm font-medium transition-colors relative ${
                    activeTab === tab
                      ? 'text-[#1A1A1A] font-semibold'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                  data-testid={`tab-${tab.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {tab}
                  {activeTab === tab && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#A7D129] rounded-t" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'Attribute' && (
            <div data-testid="attribute-tab-content">
              {/* Controls */}
              <div className="flex items-center justify-between mb-5">
                <p className="text-sm text-gray-400 italic">Contains {attributeData.length} Attributes</p>
                <div className="relative w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    value={attrSearch}
                    onChange={(e) => setAttrSearch(e.target.value)}
                    placeholder="Search for attribute"
                    className="w-full h-10 pl-9 pr-4 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent"
                    data-testid="attribute-search-input"
                  />
                </div>
              </div>

              {/* Attribute Table */}
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full" data-testid="attribute-table">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50/80">
                      <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Nama</th>
                      <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Type</th>
                      <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Description</th>
                      <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Tags</th>
                      <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Glossary</th>
                      <th className="text-center text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAttrs.map((attr, i) => (
                      <tr key={attr.name} className={`border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors`}>
                        <td className="px-5 py-4 text-sm font-medium text-[#1A1A1A] font-mono">{attr.name}</td>
                        <td className="px-5 py-4">
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded font-mono">{attr.type}</span>
                        </td>
                        <td className="px-5 py-4 text-sm text-gray-500 max-w-xs">{attr.description}</td>
                        <td className="px-5 py-4">
                          <div className="flex gap-1">
                            {attr.tags.length > 0 ? attr.tags.map(t => (
                              <span key={t} className="px-2 py-0.5 bg-gray-100 border border-gray-200 rounded text-xs font-medium text-gray-600">{t}</span>
                            )) : (
                              <span className="text-xs text-gray-300">—</span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {attr.glossary ? (
                            <span className="px-2.5 py-1 bg-blue-50 border border-blue-200 rounded-lg text-xs font-medium text-blue-700">{attr.glossary}</span>
                          ) : (
                            <button className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-gray-400 border border-dashed border-gray-300 rounded-lg hover:border-[#A7D129] hover:text-[#6B8A1A] transition-colors">
                              <Link2 className="w-3 h-3" />
                              Connect
                            </button>
                          )}
                        </td>
                        <td className="px-5 py-4 text-center">
                          <button className="p-1.5 text-gray-400 hover:text-[#1A1A1A] hover:bg-gray-100 rounded-lg transition-colors" data-testid={`action-${attr.name}`}>
                            <Settings className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredAttrs.length === 0 && (
                      <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-gray-400">No attributes found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'Profiling' && (
            <div data-testid="profiling-tab-content">
              {/* Toggle */}
              <div className="inline-flex bg-gray-100 rounded-lg p-1 mb-6" data-testid="profiling-toggle">
                <button
                  onClick={() => setProfileToggle('table')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    profileToggle === 'table' ? 'bg-[#A7D129] text-[#1A1A1A] shadow-sm' : 'text-gray-500'
                  }`}
                >
                  Table Profile
                </button>
                <button
                  onClick={() => setProfileToggle('column')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    profileToggle === 'column' ? 'bg-[#A7D129] text-[#1A1A1A] shadow-sm' : 'text-gray-500'
                  }`}
                >
                  Column Profile
                </button>
              </div>

              {profileToggle === 'table' && (
                <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
                  <p className="text-gray-400 text-sm">Table profile view coming soon.</p>
                </div>
              )}

              {profileToggle === 'column' && (
                <>
                  {/* Summary Cards */}
                  <div className="grid grid-cols-6 gap-4 mb-8" data-testid="profiling-summary-cards">
                    {[
                      { label: 'Row Count', value: '576' },
                      { label: 'Column Count', value: '10' },
                      { label: 'Profile Sample', value: '50' },
                      { label: 'Size', value: '150 kb' },
                      { label: 'Created Date', value: '12 Apr 2024' },
                      { label: 'Last Updated', value: '10 Oct 2024' },
                    ].map(card => (
                      <div key={card.label} className="bg-white border border-gray-200 rounded-xl p-4">
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">{card.label}</p>
                        <p className="text-xl font-bold text-[#1A1A1A]">{card.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Profiling Table */}
                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full" data-testid="profiling-table">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50/80">
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Name</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Data Type</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">NULL %</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">UNIQUE %</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">DISTINCT %</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Value Count</th>
                          <th className="text-center text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Tests</th>
                          <th className="text-center text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {profilingData.map(row => (
                          <tr key={row.name} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
                            <td className="px-5 py-3.5 text-sm font-medium text-[#1A1A1A] font-mono">{row.name}</td>
                            <td className="px-5 py-3.5">
                              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded font-mono">{row.dataType}</span>
                            </td>
                            <td className="px-5 py-3.5"><ProgressBar value={row.nullPct} /></td>
                            <td className="px-5 py-3.5"><ProgressBar value={row.uniquePct} /></td>
                            <td className="px-5 py-3.5"><ProgressBar value={row.distinctPct} /></td>
                            <td className="px-5 py-3.5 text-sm text-gray-600">{row.valueCount}</td>
                            <td className="px-5 py-3.5 text-center text-sm text-gray-600">{row.tests}</td>
                            <td className="px-5 py-3.5 text-center">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                row.status === 'Passed'
                                  ? 'bg-green-50 text-green-700 border-green-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}>
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {['Data Sample', 'Data Quality', 'Lineage'].includes(activeTab) && (
            <div className="bg-white border border-gray-200 rounded-xl p-16 text-center" data-testid="coming-soon-placeholder">
              <h3 className="text-xl font-bold text-[#1A1A1A] mb-2">Coming Soon</h3>
              <p className="text-sm text-gray-400">{activeTab} will be available in a future update.</p>
            </div>
          )}

          {activeTab === 'General Information' && (() => {
            const db = dbLogos[detail.dbType] || { label: detail.dbType, color: 'bg-gray-100 text-gray-700 border-gray-200', logo: '' };
            return (
              <div data-testid="general-info-tab-content">
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <table className="w-full" data-testid="general-info-table">
                    <tbody>
                      <tr className="border-b border-gray-100">
                        <td className="px-6 py-5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-48 align-top">Table Name</td>
                        <td className="px-6 py-5 text-sm font-medium text-[#1A1A1A] font-mono">{detail.name}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="px-6 py-5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-48 align-top">Schema</td>
                        <td className="px-6 py-5 text-sm text-[#1A1A1A] font-mono">{detail.schema}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="px-6 py-5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-48 align-top">Database</td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            {db.logo && <img src={db.logo} alt={db.label} className="w-8 h-8" />}
                            <div>
                              <p className="text-sm font-medium text-[#1A1A1A]">{detail.database}</p>
                              <span className={`inline-flex items-center mt-1 px-2 py-0.5 rounded text-[11px] font-medium border ${db.color}`}>{db.label}</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="px-6 py-5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-48 align-top">Database IP</td>
                        <td className="px-6 py-5 text-sm text-[#1A1A1A] font-mono">{detail.dbIp}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="px-6 py-5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-48 align-top">Last Scanned</td>
                        <td className="px-6 py-5 text-sm text-[#1A1A1A]">{detail.lastScanned}</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-48 align-top">Last Scanned By</td>
                        <td className="px-6 py-5">
                          <span className="inline-flex items-center px-2.5 py-1 bg-gray-100 border border-gray-200 rounded-lg text-xs font-medium text-gray-700">{detail.lastScannedBy}</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </Layout>
  );
};

export default TableDetail;
