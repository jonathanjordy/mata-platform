'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import DefinitionCell from '@/components/DefinitionCell';
import { Search, ArrowUpDown, Check, ChevronDown, Settings2, SlidersHorizontal } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import ConfigureMetadataDialog from './ConfigureMetadataDialog';
import FilterMenu from './FilterMenu';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "15 Jan 2025" as a number that sorts by date, without relying on how a browser reads date text. */
const dateValue = (text = '') => {
  const [day, month, year] = text.split(' ');
  return Number(year) * 10000 + (MONTHS.indexOf(month) + 1) * 100 + Number(day) || 0;
};
// A dataset's name and owner division are `title` and `ownerDivision`, as Add Metadata asks for them; a data
// element's are `name` and `dataOwner`.
const nameOf = (item) => item.title ?? item.name;
const ownerOf = (item) => item.ownerDivision ?? item.dataOwner;
const byName = (a, b) => nameOf(a).localeCompare(nameOf(b), undefined, { sensitivity: 'base', numeric: true });

// The orders the Sort menu offers. Items updated on the same day keep to name order.
const SORTS = [
  { id: 'name', label: 'Name, A to Z', compare: byName },
  { id: 'name-desc', label: 'Name, Z to A', compare: (a, b) => byName(b, a) },
  { id: 'updated', label: 'Last updated, newest first', compare: (a, b) => dateValue(b.lastUpdated) - dateValue(a.lastUpdated) || byName(a, b) },
  { id: 'updated-asc', label: 'Last updated, oldest first', compare: (a, b) => dateValue(a.lastUpdated) - dateValue(b.lastUpdated) || byName(a, b) },
];
const DEFAULT_SORT = SORTS[0].id;

// The filters each list offers, one per column with a fixed set of values, in column order. `param` is its name in
// the URL; the two that both lists share have the same names as on the search page.
const FILTERS = {
  datasets: [
    { key: 'type', param: 'type', title: 'Type' },
    { key: 'ownerDivision', param: 'owner', title: 'Data Owner' },
    { key: 'confidentialityLevel', param: 'level', title: 'Confidentiality' },
  ],
  elements: [
    { key: 'dataType', param: 'datatype', title: 'Data Type' },
    { key: 'dataDomain', param: 'domain', title: 'Data Domain' },
    { key: 'dataOwner', param: 'owner', title: 'Data Owner' },
    { key: 'confidentialityLevel', param: 'level', title: 'Confidentiality' },
  ],
};
const NOUNS = { datasets: ['dataset', 'datasets'], elements: ['data element', 'data elements'] };

/** The Sort button and its menu: the button names the order in use, and picking another closes the menu. */
const SortMenu = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const current = SORTS.find((sort) => sort.id === value);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 h-11 px-4 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-600"
          data-testid="sort-button"
        >
          <ArrowUpDown className="w-4 h-4 text-gray-500" aria-hidden="true" />
          <span>
            Sort: <span className="text-[#1A1A1A]">{current.label}</span>
          </span>
          <ChevronDown className="w-4 h-4 text-gray-500" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 max-w-[calc(100vw-2rem)] p-2 rounded-lg border-gray-200" data-testid="sort-options">
        <p className="px-3 pt-1 pb-2 text-xs font-semibold text-gray-500" id="sort-options-title">Sort by</p>
        <ul aria-labelledby="sort-options-title">
          {SORTS.map((sort) => {
            const selected = sort.id === value;
            return (
              <li key={sort.id}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(sort.id);
                    setOpen(false);
                  }}
                  aria-pressed={selected}
                  className={`flex w-full items-center gap-3 min-h-11 px-3 rounded-lg text-left text-sm transition-colors ${
                    selected ? 'bg-[#A7D129]/15 font-semibold text-[#1A1A1A]' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                  data-testid={`sort-option-${sort.id}`}
                >
                  <span className="flex-1">{sort.label}</span>
                  {selected && <Check className="w-4 h-4 text-[#5A7416]" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
};

/**
 * The Metadata Repository (PRD 6.2): every dataset or every data element, as a table to search, sort and filter.
 * The tab, sort and filters live in the URL, so a sorted and filtered list can be shared; the search text does not.
 */
const MetadataRepository = ({ datasets, dataElements, editChoices }) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeTab = searchParams.get('tab') === 'elements' ? 'elements' : 'datasets';
  const sortId = SORTS.some((sort) => sort.id === searchParams.get('sort')) ? searchParams.get('sort') : DEFAULT_SORT;
  const filters = FILTERS[activeTab];
  const picked = Object.fromEntries(filters.map(({ param }) => [param, searchParams.getAll(param)]));
  const activeFilters = filters.reduce((total, { param }) => total + picked[param].length, 0);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);
  const [showItemsDropdown, setShowItemsDropdown] = useState(false);
  const [configuring, setConfiguring] = useState(false);
  // Filters stay out of the way until asked for, or until a link arrives with some picked.
  const [showFilters, setShowFilters] = useState(activeFilters > 0);

  // Back to page 1 whenever the tab changes, including through the browser's back button
  const [pagedTab, setPagedTab] = useState(activeTab);
  if (pagedTab !== activeTab) {
    setPagedTab(activeTab);
    setCurrentPage(1);
  }

  const data = activeTab === 'datasets' ? datasets : dataElements;
  const [singular, plural] = NOUNS[activeTab];

  // The search box, then the filters: within one filter any picked value will do, across filters all must hold.
  const query = searchQuery.trim().toLowerCase();
  const searched = data.filter(
    (item) =>
      nameOf(item).toLowerCase().includes(query) ||
      item.definition.toLowerCase().includes(query) ||
      ownerOf(item).toLowerCase().includes(query)
  );
  const passes = (item, except) =>
    filters.every(({ key, param }) => param === except || picked[param].length === 0 || picked[param].includes(item[key]));
  const shown = searched.filter((item) => passes(item)).sort(SORTS.find((sort) => sort.id === sortId).compare);

  // Each filter offers every value in the list, with how many items it would show given the search and the other filters.
  const optionsFor = ({ key, param }) => {
    const pool = searched.filter((item) => passes(item, param));
    const values = [...new Set([...data.map((item) => item[key]), ...picked[param]])].filter(Boolean);
    const options = values.map((value) => ({ value, count: pool.filter((item) => item[key] === value).length }));
    return param === 'level'
      ? options.sort((a, b) => a.value.localeCompare(b.value))
      : options.sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
  };

  // Pagination
  const totalPages = Math.ceil(shown.length / itemsPerPage);
  const page = Math.min(currentPage, Math.max(totalPages, 1));
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedData = shown.slice(startIndex, startIndex + itemsPerPage);

  /** Changes the sort or filters in the URL, without a new history entry, and goes back to page 1. */
  const updateParams = (changes) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([param, value]) => {
      params.delete(param);
      [].concat(value ?? []).forEach((item) => params.append(param, item));
    });
    window.history.replaceState(null, '', `?${params}`);
    setCurrentPage(1);
  };
  const clearFilters = () => updateParams(Object.fromEntries(filters.map(({ param }) => [param, []])));

  // Each list has its own filters, so a new tab starts without any; the sort applies to both and stays.
  const handleTabChange = (tab) => {
    const params = new URLSearchParams({ tab });
    if (sortId !== DEFAULT_SORT) params.set('sort', sortId);
    window.history.pushState(null, '', `?${params}`);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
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
    <div className="min-h-screen bg-white" data-testid="metadata-repository-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header with Configure Metadata: add new metadata or edit what is here (PRD 6.2) */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A]">Metadata Repository</h1>
          <button
            type="button"
            onClick={() => setConfiguring(true)}
            className="flex items-center gap-2 h-11 px-4 bg-[#A7D129] text-[#1A1A1A] font-medium rounded-lg hover:bg-[#96BD24] transition-colors"
            aria-haspopup="dialog"
            data-testid="configure-metadata-button"
          >
            <Settings2 className="w-4 h-4" aria-hidden="true" />
            Configure Metadata
          </button>
        </div>
        <ConfigureMetadataDialog open={configuring} onOpenChange={setConfiguring} choices={editChoices} />

        <p className="text-gray-600 mb-8">Enterprise Data Management Platform</p>

        {/* Pill Tab Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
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

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Items per page selector */}
            <div className="relative">
              <button
                onClick={() => setShowItemsDropdown(!showItemsDropdown)}
                className="flex items-center gap-2 h-11 px-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-600"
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
                        itemsPerPage === value ? 'text-[#1A1A1A] font-semibold bg-[#A7D129]/15' : 'text-gray-600'
                      }`}
                      data-testid={`items-option-${value}`}
                    >
                      {value} items
                    </button>
                  ))}
                </div>
              )}
            </div>
            <SortMenu value={sortId} onChange={(id) => updateParams({ sort: id === DEFAULT_SORT ? [] : id })} />
            <button
              type="button"
              onClick={() => setShowFilters((open) => !open)}
              aria-expanded={showFilters}
              aria-controls="repository-filters"
              className={`flex items-center gap-2 h-11 px-4 border rounded-lg transition-colors text-sm font-medium ${
                showFilters ? 'border-gray-300 bg-gray-50 text-[#1A1A1A]' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
              data-testid="filter-button"
            >
              <SlidersHorizontal className="w-4 h-4 text-gray-500" aria-hidden="true" />
              Filters
              {activeFilters > 0 && <span className="tabular-nums">({activeFilters})</span>}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              data-testid="repository-search-input"
              className="w-full h-12 pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent"
            />
          </div>
        </div>

        {/* Filters: one dropdown per column with a fixed set of values (PRD 6.2) */}
        {showFilters && (
          <div id="repository-filters" className="flex flex-wrap items-center gap-3 mb-6" data-testid="repository-filters">
            {filters.map((filter) => (
              <FilterMenu
                key={filter.param}
                title={filter.title}
                name={filter.param}
                options={optionsFor(filter)}
                selected={picked[filter.param]}
                onChange={(next) => updateParams({ [filter.param]: next })}
                renderLabel={
                  filter.param === 'level' ? (value) => <span className={`badge badge-c${value.slice(-1)}`}>{value}</span> : undefined
                }
              />
            ))}
            {activeFilters > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                data-testid="clear-filters-button"
                className="h-11 px-2 text-sm font-medium text-[#1A1A1A] underline decoration-[#A7D129] decoration-2 underline-offset-4 hover:decoration-[#96BD24] transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        <p className="mb-4 text-sm text-gray-600" data-testid="repository-count" aria-live="polite">
          {shown.length === data.length
            ? `${data.length} ${data.length === 1 ? singular : plural}`
            : `${shown.length} of ${data.length} ${plural}`}
        </p>

        {/* Table */}
        <div className="bg-white border border-gray-100 rounded-lg overflow-hidden" data-testid="data-table">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {activeTab === 'datasets' ? (
                    <>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Dataset Name</th>
                      <th className="w-[32%] min-w-64 px-6 py-4 text-left text-xs font-semibold text-gray-500">Definition</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Type</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Data Owner</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Confidentiality</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Last Updated</th>
                    </>
                  ) : (
                    <>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Data Element Name</th>
                      <th className="w-[32%] min-w-64 px-6 py-4 text-left text-xs font-semibold text-gray-500">Definition</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Data Type</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Data Domain</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Data Owner</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Confidentiality</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Last Updated</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={activeTab === 'datasets' ? 6 : 7} className="px-6 py-16 text-center" data-testid="repository-empty">
                      <p className="text-base font-semibold text-[#1A1A1A]">
                        {data.length === 0
                          ? `No ${plural} yet`
                          : `No ${plural} match your ${query && activeFilters ? 'search and filters' : query ? 'search' : 'filters'}`}
                      </p>
                      {activeFilters > 0 && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          data-testid="repository-empty-clear-filters"
                          className="mt-4 inline-flex items-center justify-center h-12 px-6 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 transition-colors"
                        >
                          Clear filters
                        </button>
                      )}
                    </td>
                  </tr>
                )}
                {paginatedData.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => {
                      if (activeTab === 'datasets') {
                        router.push(`/repository/dataset/${item.id}`);
                      } else {
                        router.push(`/repository/element/${item.id}`);
                      }
                    }}
                    data-testid={`table-row-${item.id}`}
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-[#1A1A1A]">{nameOf(item)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <DefinitionCell definition={item.definition} />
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
                    <td className="px-6 py-4 text-sm text-gray-600">{ownerOf(item)}</td>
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
              onClick={() => setCurrentPage(Math.max(1, page - 1))}
              disabled={page === 1}
              data-testid="pagination-prev"
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
              <button
                key={number}
                onClick={() => setCurrentPage(number)}
                aria-current={page === number ? 'page' : undefined}
                data-testid={`pagination-page-${number}`}
                className={`px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${
                  page === number
                    ? 'bg-[#A7D129] text-[#1A1A1A] border-[#A7D129]'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {number}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              data-testid="pagination-next"
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MetadataRepository;
