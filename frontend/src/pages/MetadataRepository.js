import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import DefinitionCell from '../components/DefinitionCell';
import { Search, ArrowUpDown, Filter, ChevronDown } from 'lucide-react';
import { datasets, dataElements } from '../data/mockData';

const MetadataRepository = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'datasets');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);
  const [showItemsDropdown, setShowItemsDropdown] = useState(false);

  const data = activeTab === 'datasets' ? datasets : dataElements;
  
  // Filter data based on search
  const filteredData = data.filter(item => {
    const query = searchQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(query) ||
      item.definition.toLowerCase().includes(query) ||
      item.dataOwner.toLowerCase().includes(query)
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  // Reset page when tab or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(value);
    setCurrentPage(1);
    setShowItemsDropdown(false);
  };

  const getConfidentialityBadge = (level) => {
    const number = level.slice(-1);
    return `badge badge-c${number}`;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-white" data-testid="metadata-repository-page">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Metadata Repository</h1>
            <p className="text-gray-600">Browse and manage your enterprise data catalog</p>
          </div>

          {/* Pill Tab Navigation */}
          <div className="flex items-center justify-between mb-6">
            <div className="pill-nav" data-testid="tab-navigation">
              <button
                onClick={() => handleTabChange('datasets')}
                className={activeTab === 'datasets' ? 'active' : ''}
                data-testid="tab-datasets"
              >
                Datasets
              </button>
              <button
                onClick={() => handleTabChange('elements')}
                className={activeTab === 'elements' ? 'active' : ''}
                data-testid="tab-data-elements"
              >
                Data Elements
              </button>
            </div>

            {/* Add Metadata Button */}
            <button
              onClick={() => navigate('/metadata-submission')}
              className="flex items-center gap-2 px-6 py-3 bg-[#A7D129] text-[#1A1A1A] font-semibold rounded-lg hover:bg-[#96BD24] transition-colors"
              data-testid="add-metadata-button"
            >
              <span className="text-lg">+</span>
              Add Metadata
            </button>
          </div>

          {/* Search and Controls */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex-1 max-w-md">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${activeTab}...`}
                  data-testid="repository-search-input"
                  className="w-full h-12 pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent"
                />
              </div>
            </div>
              {/* Items per page selector */}
              <div className="relative">
                <button
                  onClick={() => setShowItemsDropdown(!showItemsDropdown)}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-600"
                  data-testid="items-per-page-button"
                >
                  {itemsPerPage} per page
                  <ChevronDown className="w-4 h-4" />
                </button>
                {showItemsDropdown && (
                  <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-10" data-testid="items-per-page-dropdown">
                    {[8, 16, 24, 50].map((value) => (
                      <button
                        key={value}
                        onClick={() => handleItemsPerPageChange(value)}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 transition-colors ${
                          itemsPerPage === value ? 'text-[#A7D129] font-medium' : 'text-gray-600'
                        }`}
                        data-testid={`items-option-${value}`}
                      >
                        {value} items
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                data-testid="sort-button"
              >
                <ArrowUpDown className="w-5 h-5 text-gray-600" />
              </button>
              <button
                className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                data-testid="filter-button"
              >
                <Filter className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${activeTab}...`}
                data-testid="repository-search-input"
                className="w-full h-12 pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent"
              />
            </div>
          </div>

          {/* Table */}
          <div className="bg-white border border-gray-100 rounded-lg overflow-hidden" data-testid="data-table">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {activeTab === 'datasets' ? (
                      <>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Dataset Name</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Definition</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Data Owner</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Confidentiality</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Last Updated</th>
                      </>
                    ) : (
                      <>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Data Element Name</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Definition</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Data Type</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Data Domain</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Data Owner</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Confidentiality</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Last Updated</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedData.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => {
                        if (activeTab === 'datasets') {
                          navigate(`/repository/dataset/${item.id}`);
                        } else {
                          navigate(`/repository/element/${item.id}`);
                        }
                      }}
                      data-testid={`table-row-${item.id}`}
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-[#1A1A1A]">{item.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <DefinitionCell definition={item.definition} maxLength={60} />
                      </td>
                      {activeTab === 'datasets' ? (
                        <td className="px-6 py-4">
                          <span className="badge badge-dataset">{item.type}</span>
                        </td>
                      ) : (
                        <>
                          <td className="px-6 py-4">
                            <span className="badge badge-data-element">{item.dataType}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="badge badge-dataset">{item.dataDomain}</span>
                          </td>
                        </>
                      )}
                      <td className="px-6 py-4 text-sm text-gray-600">{item.dataOwner}</td>
                      <td className="px-6 py-4">
                        <span className={getConfidentialityBadge(item.confidentialityLevel)}>
                          {item.confidentialityLevel}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{item.lastUpdated}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2" data-testid="pagination">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                data-testid="pagination-prev"
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  data-testid={`pagination-page-${page}`}
                  className={`px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-[#A7D129] text-[#1A1A1A] border-[#A7D129]'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                data-testid="pagination-next"
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default MetadataRepository;