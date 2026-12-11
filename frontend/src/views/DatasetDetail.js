import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import DefinitionCell from '../components/DefinitionCell';
import Breadcrumbs from '../components/Breadcrumbs';
import { ArrowLeft, Edit, Archive, Search } from 'lucide-react';
import { datasets, dataElements, datasetLinkedElements, datasetGovernance, datasetAliases } from '../data/mockData';

const DatasetDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const dataset = datasets.find(ds => ds.id === id);
  const governance = datasetGovernance[id];
  const aliases = datasetAliases[id] || [];
  const linkedElementIds = datasetLinkedElements[id] || [];
  
  // Get linked data elements
  const linkedElements = dataElements.filter(de => linkedElementIds.includes(de.id));
  
  // Filter linked elements by search
  const filteredElements = linkedElements.filter(item => {
    const query = searchQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(query) ||
      item.definition.toLowerCase().includes(query) ||
      item.dataOwner.toLowerCase().includes(query)
    );
  });

  if (!dataset) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-[#1A1A1A] mb-2">Dataset Not Found</h2>
            <button
              onClick={() => navigate('/repository')}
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
      <div className="min-h-screen bg-[#FAFAFA]" data-testid="dataset-detail-page">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Breadcrumbs */}
          <Breadcrumbs
            items={[
              { label: 'Metadata Repository', href: '/repository?tab=datasets' },
              { label: 'Datasets', href: '/repository?tab=datasets' },
              { label: dataset.name }
            ]}
          />

          {/* Header Actions */}
          <div className="flex items-center justify-between mb-8" data-testid="header-actions">
            <button
              onClick={() => navigate('/repository?tab=datasets')}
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
                Edit Dataset
              </button>
              <button
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                data-testid="archive-button"
              >
                <Archive className="w-4 h-4" />
                Archive Dataset
              </button>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-12 gap-6">
            {/* Left Column - Main Content (70%) */}
            <div className="col-span-8 space-y-6">
              {/* Section 1: Dataset Information */}
              <div className="bg-white rounded-lg border border-gray-200 p-8" data-testid="dataset-info">
                <h1 className="text-3xl font-bold text-[#1A1A1A] mb-8">{dataset.name}</h1>
                
                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                      Definition
                    </label>
                    <p className="text-base text-gray-700 leading-relaxed">{dataset.definition}</p>
                  </div>

                  {aliases.length > 0 && (
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
                        Aliases
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {aliases.map((alias, index) => (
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
                      Data Type
                    </label>
                    <span className="badge badge-dataset text-base px-4 py-2">{dataset.type}</span>
                  </div>
                </div>
              </div>

              {/* Section 2: Linked Data Elements */}
              <div className="bg-white rounded-lg border border-gray-200 p-8" data-testid="linked-elements">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-semibold text-[#1A1A1A]">Linked Data Elements</h2>
                  <span className="text-sm text-gray-500">{linkedElements.length} elements</span>
                </div>

                {/* Local Search */}
                <div className="relative mb-6">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search linked elements..."
                    data-testid="linked-elements-search"
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent focus:bg-white transition-colors"
                  />
                </div>

                {/* Sub-Table */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Data Element Title
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Definition
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Type
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Data Owner
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Confidentiality
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-100">
                        {filteredElements.length > 0 ? (
                          filteredElements.map((element) => (
                            <tr
                              key={element.id}
                              className="hover:bg-gray-50 transition-colors cursor-pointer"
                              onClick={() => navigate(`/repository/element/${element.id}`, {
                                state: { 
                                  from: 'dataset',
                                  datasetId: dataset.id,
                                  datasetName: dataset.name
                                }
                              })}
                              data-testid={`linked-element-${element.id}`}
                            >
                              <td className="px-6 py-4">
                                <div className="font-medium text-[#1A1A1A]">{element.name}</div>
                              </td>
                              <td className="px-6 py-4">
                                <DefinitionCell definition={element.definition} maxLength={50} />
                              </td>
                              <td className="px-6 py-4">
                                <span className="badge badge-data-element">{element.dataType}</span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-600">{element.dataOwner}</td>
                              <td className="px-6 py-4">
                                <span className={getConfidentialityBadge(element.confidentialityLevel)}>
                                  {element.confidentialityLevel}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                              No data elements found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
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
                      <div className="text-xs text-gray-500 mb-1">Data Owner</div>
                      <div className="text-sm font-medium text-gray-900">{governance.dataOwnerName}</div>
                    </div>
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

                {/* Block 3 - Confidentiality */}
                <div className="bg-gray-50 rounded-lg p-5 space-y-4 border border-gray-100">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Confidentiality Level
                  </h4>
                  <div className="flex items-center justify-center py-3">
                    <span className={`${getConfidentialityBadge(dataset.confidentialityLevel)} text-lg px-6 py-3`}>
                      {dataset.confidentialityLevel}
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

export default DatasetDetail;
