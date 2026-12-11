'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Filter, Table2, Database, Server, Workflow, Box, ChevronRight, ChevronLeft } from 'lucide-react';
import { catalogData } from '@/data/catalogData';

const assetTypes = [
  { key: 'All', icon: Box, label: 'All Assets' },
  { key: 'Table', icon: Table2, label: 'Table' },
  { key: 'Stored Procedure', icon: Workflow, label: 'Stored Procedures' },
  { key: 'Database', icon: Database, label: 'Database' },
  { key: 'Database Schema', icon: Server, label: 'Database Schema' },
  { key: 'Service', icon: Box, label: 'Services' }
];

const getTypeBadgeClass = (type) => {
  switch (type) {
    case 'Table': return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Stored Procedure': return 'bg-violet-50 text-violet-700 border-violet-200';
    case 'Database': return 'bg-teal-50 text-teal-700 border-teal-200';
    case 'Database Schema': return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Service': return 'bg-rose-50 text-rose-700 border-rose-200';
    default: return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

const ITEMS_PER_PAGE = 8;

const OwnerPills = ({ owners }) => {
  const visible = owners.slice(0, 3);
  const remaining = owners.length - 3;
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {visible.map(o => (
        <span key={o} className="px-2 py-0.5 bg-gray-100 border border-gray-200 rounded text-xs font-medium text-gray-600">{o}</span>
      ))}
      {remaining > 0 && (
        <span className="px-2 py-0.5 border border-[#A7D129] rounded text-xs font-medium text-[#5A7416] cursor-pointer hover:bg-[#A7D129]/10 transition-colors">
          +{remaining} more
        </span>
      )}
    </div>
  );
};

const DomainPills = ({ domains }) => {
  const visible = domains.slice(0, 2);
  const remaining = domains.length - 2;
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {visible.map(d => (
        <span key={d} className="px-2 py-0.5 bg-gray-100 border border-gray-200 rounded text-xs font-medium text-gray-600">{d}</span>
      ))}
      {remaining > 0 && (
        <span className="px-2 py-0.5 border border-[#A7D129] rounded text-xs font-medium text-[#5A7416] cursor-pointer hover:bg-[#A7D129]/10 transition-colors">
          +{remaining} more
        </span>
      )}
    </div>
  );
};

const DataCatalog = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const router = useRouter();

  const typeCounts = useMemo(() => {
    const counts = { All: catalogData.length };
    catalogData.forEach(item => {
      counts[item.type] = (counts[item.type] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredData = useMemo(() => {
    let items = catalogData;
    if (selectedType !== 'All') items = items.filter(i => i.type === selectedType);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter(i =>
        i.name.toLowerCase().includes(q) ||
        i.source.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.owners.some(o => o.toLowerCase().includes(q)) ||
        i.domains.some(d => d.toLowerCase().includes(q))
      );
    }
    return items;
  }, [searchQuery, selectedType]);

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = filteredData.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleTypeChange = (type) => {
    setSelectedType(type);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50/50" data-testid="data-catalog-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Data Catalog</h1>
          <p className="text-gray-500">Discover and explore technical metadata across your data landscape</p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex items-center gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              placeholder="Looking for specific data?"
              className="w-full h-12 pl-10 pr-4 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent text-sm"
              data-testid="catalog-search-input"
            />
          </div>
          <button
            className="flex items-center gap-2 px-4 h-12 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-600"
            data-testid="catalog-filter-button"
          >
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>

        {/* Two Column Layout */}
        <div className="flex gap-6">
          {/* Left Sidebar - Asset Types */}
          <div className="w-56 shrink-0">
            <div className="bg-white border border-gray-200 rounded-xl p-4 sticky top-24" data-testid="asset-type-sidebar">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-3">Data Asset</h3>
              <ul className="space-y-0.5">
                {assetTypes.map(({ key, icon: Icon, label }) => (
                  <li key={key}>
                    <button
                      onClick={() => handleTypeChange(key)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all ${
                        selectedType === key
                          ? 'bg-[#A7D129] text-[#1A1A1A] font-semibold shadow-sm'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                      data-testid={`asset-type-${key.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="text-left">{label}</span>
                      </div>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        selectedType === key
                          ? 'bg-[#1A1A1A]/10 text-[#1A1A1A]'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {typeCounts[key] || 0}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Main Content - Card List */}
          <div className="flex-1 min-w-0">
            <div className="space-y-4">
              {paginatedData.length > 0 ? (
                paginatedData.map(item => (
                  <div
                    key={item.id}
                    className="bg-white border border-gray-200 rounded-xl p-5 hover:border-[#A7D129] transition-all hover:shadow-sm"
                    data-testid={`catalog-card-${item.id}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Source Path */}
                        <p className="text-xs text-gray-500 mb-1.5 font-mono truncate">{item.source}</p>

                        {/* Name + Type Badge */}
                        <div className="flex items-center gap-2.5 mb-2">
                          <h3 className="text-base font-bold text-[#1A1A1A]">{item.name}</h3>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${getTypeBadgeClass(item.type)}`}>
                            {item.type}
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-sm text-gray-500 leading-relaxed mb-4 line-clamp-2">{item.description}</p>

                        {/* Owner + Domain Row */}
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Owner:</span>
                            <OwnerPills owners={item.owners} />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Domain:</span>
                            <DomainPills domains={item.domains} />
                          </div>
                        </div>
                      </div>

                      {/* View Detail */}
                      <button
                        onClick={() => router.push(`/catalog/table/${item.id}`)}
                        className="shrink-0 flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-[#A7D129] hover:text-[#1A1A1A] transition-all mt-4"
                        data-testid={`view-detail-${item.id}`}
                      >
                        View Detail
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-16 text-gray-500 bg-white rounded-xl border border-gray-200">
                  No data assets found matching your criteria.
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4">
                <span className="text-sm text-gray-500">
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filteredData.length)} of {filteredData.length} entries
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    data-testid="pagination-prev"
                  >
                    <ChevronLeft className="w-4 h-4 text-gray-600" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === page
                          ? 'bg-[#A7D129] text-[#1A1A1A]'
                          : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                      data-testid={`pagination-page-${page}`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    data-testid="pagination-next"
                  >
                    <ChevronRight className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataCatalog;
