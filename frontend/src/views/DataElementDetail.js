import React, { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Layout from '../components/Layout';
import Breadcrumbs from '../components/Breadcrumbs';
import { ArrowLeft, Edit, Archive, Search, CheckCircle, XCircle } from 'lucide-react';
import { dataElements, datasets, dataElementRelationships, dataElementOperationalMetadata, dataElementGovernance } from '../data/mockData';

const DataElementDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');

  const dataElement = dataElements.find(de => de.id === id);
  const relationships = dataElementRelationships[id] || [];
  const operationalMetadata = dataElementOperationalMetadata[id];
  const governance = dataElementGovernance[id];

  // Get navigation state
  const fromState = location.state;
  
  // Build dynamic breadcrumbs based on where user came from
  const buildBreadcrumbs = () => {
    const baseCrumbs = [
      { label: 'Metadata Repository', href: '/repository?tab=elements' }
    ];

    if (fromState?.from === 'dataset') {
      // User came from a dataset detail page
      return [
        ...baseCrumbs,
        { label: 'Datasets', href: '/repository?tab=datasets' },
        { label: fromState.datasetName, href: `/repository/dataset/${fromState.datasetId}` },
        { label: dataElement.name }
      ];
    } else {
      // User came from data elements list
      return [
        ...baseCrumbs,
        { label: 'Data Elements', href: '/repository?tab=elements' },
        { label: dataElement.name }
      ];
    }
  };

  // Filter relationships by search
  const filteredRelationships = relationships.filter(item => {
    const query = searchQuery.toLowerCase();
    return (
      item.entityName.toLowerCase().includes(query) ||
      item.entityType.toLowerCase().includes(query) ||
      item.relationshipType.toLowerCase().includes(query)
    );
  });

  if (!dataElement) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-[#1A1A1A] mb-2">Data Element Not Found</h2>
            <button
              onClick={() => navigate('/repository?tab=elements')}
              className="text-[#1A1A1A] underline decoration-[#A7D129] decoration-2 underline-offset-4 hover:decoration-[#96BD24] font-medium"
            >
              Back to Repository
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const getConfidentialityBadge = (level) => {
    const number = level.slice(-1);
    return `badge badge-c${number}`;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-[#FAFAFA]" data-testid="data-element-detail-page">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Breadcrumbs */}
          <Breadcrumbs items={buildBreadcrumbs()} />

          {/* Header Actions */}
          <div className="flex items-center justify-between mb-8" data-testid="header-actions">
            <button
              onClick={() => navigate('/repository?tab=elements')}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all"
              data-testid="back-button"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Metadata Repository
            </button>
            <div className="flex items-center gap-3">
              <button
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                data-testid="edit-button"
              >
                <Edit className="w-4 h-4" />
                Edit Data Element
              </button>
              <button
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                data-testid="archive-button"
              >
                <Archive className="w-4 h-4" />
                Archive Data Element
              </button>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-12 gap-6">
            {/* Left Column - Main Content (70%) */}
            <div className="col-span-8 space-y-6">
              {/* Section 1: Data Element Information */}
              <div className="bg-white rounded-lg border border-gray-200 p-8" data-testid="element-info">
                <h1 className="text-3xl font-bold text-[#1A1A1A] mb-8">{dataElement.name}</h1>
                
                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                      Definition
                    </label>
                    <p className="text-base text-gray-700 leading-relaxed">{dataElement.definition}</p>
                  </div>

                  {dataElement.aliases && dataElement.aliases.length > 0 && (
                    <div className="col-span-2">
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                        Aliases
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {dataElement.aliases.map((alias, index) => (
                          <span
                            key={index}
                            className="px-4 py-2 bg-gray-50 text-gray-700 text-sm rounded-lg font-mono border border-gray-200"
                            data-testid={`alias-${index}`}
                          >
                            {alias}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                      Example
                    </label>
                    <p className="text-sm text-gray-700 font-mono bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                      {dataElement.example}
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                      Category
                    </label>
                    <span className="badge badge-dataset text-sm px-4 py-2">{dataElement.category}</span>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                      Is PII
                    </label>
                    <div className="flex items-center gap-2">
                      {dataElement.isPII ? (
                        <>
                          <CheckCircle className="w-5 h-5 text-red-600" />
                          <span className="text-sm font-medium text-red-600">Yes - Contains PII</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-green-600" />
                          <span className="text-sm font-medium text-green-600">No PII</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                      Data Type
                    </label>
                    <span className="badge badge-data-element text-sm px-4 py-2">{dataElement.dataType}</span>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                      Length
                    </label>
                    <p className="text-sm text-gray-700">{dataElement.length}</p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                      Data Domain
                    </label>
                    <span className="badge badge-dataset text-sm px-4 py-2">{dataElement.dataDomain}</span>
                  </div>

                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                      Business Logic
                    </label>
                    <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-200">
                      {dataElement.businessLogic}
                    </p>
                  </div>

                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                      Formulation
                    </label>
                    <p className="text-sm text-gray-700 leading-relaxed font-mono bg-gray-50 p-4 rounded-lg border border-gray-200">
                      {dataElement.formulation}
                    </p>
                  </div>

                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                      Data Retention
                    </label>
                    <p className="text-sm text-gray-700 leading-relaxed">{dataElement.dataRetention}</p>
                  </div>
                </div>
              </div>

              {/* Section 2: Entity Relationship */}
              <div className="bg-white rounded-lg border border-gray-200 p-8" data-testid="entity-relationships">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-semibold text-[#1A1A1A]">Entity Relationship</h2>
                  <span className="text-sm text-gray-500">{relationships.length} relationships</span>
                </div>

                {/* Local Search */}
                <div className="relative mb-6">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search relationships..."
                    data-testid="relationships-search"
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent focus:bg-white transition-colors"
                  />
                </div>

                {/* Relationship Table */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Entity Name
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Entity Type
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Relationship Type
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-100">
                        {filteredRelationships.length > 0 ? (
                          filteredRelationships.map((rel, index) => (
                            <tr
                              key={index}
                              className="hover:bg-gray-50 transition-colors cursor-pointer"
                              onClick={() => {
                                if (rel.entityType === 'Dataset') {
                                  navigate(`/repository/dataset/${rel.entityId}`);
                                } else {
                                  // Preserve breadcrumb when navigating to another element from this element
                                  navigate(`/repository/element/${rel.entityId}`, {
                                    state: fromState // Pass along the original navigation state
                                  });
                                }
                              }}
                              data-testid={`relationship-${index}`}
                            >
                              <td className="px-6 py-4">
                                <div className="font-medium text-[#1A1A1A]">{rel.entityName}</div>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`badge ${rel.entityType === 'Dataset' ? 'badge-dataset' : 'badge-data-element'}`}>
                                  {rel.entityType}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm text-gray-700 px-3 py-1 bg-gray-50 rounded-full border border-gray-200">
                                  {rel.relationshipType}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="3" className="px-6 py-12 text-center text-gray-500">
                              No relationships found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Section 3: Operational Metadata */}
              {operationalMetadata && (
                <div className="bg-white rounded-lg border border-gray-200 p-8" data-testid="operational-metadata">
                  <h2 className="text-2xl font-semibold text-[#1A1A1A] mb-6">Operational Metadata</h2>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                        Backup Criteria
                      </label>
                      <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-200">
                        {operationalMetadata.backupCriteria}
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                        Restore Criteria
                      </label>
                      <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-200">
                        {operationalMetadata.restoreCriteria}
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                        Logs Criteria
                      </label>
                      <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-200">
                        {operationalMetadata.logsCriteria}
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                        SLA Rules
                      </label>
                      <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-200">
                        {operationalMetadata.slaRules}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Governance Sidebar (30%) */}
            <div className="col-span-4">
              <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6 sticky top-24" data-testid="governance-sidebar">
                <h3 className="text-lg font-semibold text-[#1A1A1A]">Governance Information</h3>

                {/* Block 1 - Submission Info */}
                <div className="bg-gray-50 rounded-lg p-5 space-y-4 border border-gray-100">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Submission Info
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Data Steward</div>
                      <div className="text-sm font-medium text-gray-900">{governance.dataSteward}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Submitted Date</div>
                      <div className="text-sm font-medium text-gray-900">{governance.submittedDate}</div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-300"></div>

                {/* Block 2 - Approval Info */}
                <div className="bg-gray-50 rounded-lg p-5 space-y-4 border border-gray-100">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Approval Info
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Metadata Specialist</div>
                      <div className="text-sm font-medium text-gray-900">{governance.metadataSpecialist}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Approved Date</div>
                      <div className="text-sm font-medium text-gray-900">{governance.approvedDate}</div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-300"></div>

                {/* Block 3 - Officer Information */}
                <div className="bg-gray-50 rounded-lg p-5 space-y-4 border border-gray-100">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Officer Information
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Data Steward</div>
                      <div className="text-sm font-medium text-gray-900">{governance.dataSteward}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Data Custodian</div>
                      <div className="text-sm font-medium text-gray-900">{governance.dataCustodian}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Data Owner</div>
                      <div className="text-sm font-medium text-gray-900">{governance.dataOwnerDivision}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Data Producer</div>
                      <div className="text-sm font-medium text-gray-900">{governance.dataProducerDivision}</div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-300"></div>

                {/* Block 4 - Confidentiality */}
                <div className="bg-gray-50 rounded-lg p-5 space-y-4 border border-gray-100">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Confidentiality Level
                  </h4>
                  <div className="flex items-center justify-center py-3">
                    <span className={`${getConfidentialityBadge(dataElement.confidentialityLevel)} text-lg px-6 py-3`}>
                      {dataElement.confidentialityLevel}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DataElementDetail;
