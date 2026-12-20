'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Eye, Search, SlidersHorizontal, SearchX } from 'lucide-react';
import TypewriterSearch, { searchTerms } from '@/components/TypewriterSearch';
import DataElementPeek from '@/components/DataElementPeek';
import Field from '@/components/Field';
import { withSearch } from '../searchLink';
import DatasetPeek from './DatasetPeek';
import FilterMenu from './FilterMenu';

const TYPES = [
  { id: 'all', label: 'All' },
  { id: 'datasets', label: 'Datasets', itemType: 'Dataset' },
  { id: 'elements', label: 'Data Elements', itemType: 'Data Element' },
];
const LEVELS = ['C1', 'C2', 'C3', 'C4'];

// A result's page, told which search it came from so its Back button returns here (searchLink.js).
const hrefOf = (item, fromSearch) =>
  withSearch(`/repository/${item.itemType === 'Dataset' ? 'dataset' : 'element'}/${item.id}`, fromSearch);
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** `text` with every occurrence of the search query set in bold, so it is clear why a result came up. */
const Highlight = ({ text, query }) => {
  if (!text || !query) return text ?? null;
  const pattern = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
  return text.split(pattern).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-semibold text-[#1A1A1A]">
        {part}
      </strong>
    ) : (
      part
    )
  );
};

const SecondaryLink = ({ className = '', ...props }) => (
  <Link
    className={`inline-flex items-center justify-center gap-2 h-12 px-6 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 transition-colors ${className}`}
    {...props}
  />
);

// A dataset's name and owner division are `title` and `ownerDivision`, as Add Metadata asks for them; a data
// element's are `name` and `dataOwner`.
const nameOf = (item) => item.title ?? item.name;
const ownerOf = (item) => item.ownerDivision ?? item.dataOwner;

/** One dataset or data element. The whole card opens its page; the eye opens a quick look without leaving the results. */
const ResultCard = ({ item, query, fromSearch }) => {
  const isDataset = item.itemType === 'Dataset';
  const mark = (text) => <Highlight text={text} query={query} />;

  const peekButton = (
    <button
      type="button"
      aria-label={`Quick look at ${nameOf(item)}`}
      data-testid={`result-peek-${item.id}`}
      className="relative z-10 shrink-0 -mt-2 -mr-2 w-11 h-11 flex items-center justify-center rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
    >
      <Eye className="w-5 h-5" />
    </button>
  );
  const peekFooter = (
    <div className="flex justify-end">
      <SecondaryLink href={hrefOf(item, fromSearch)} className="group" data-testid={`result-peek-open-${item.id}`}>
        {isDataset ? 'Open dataset page' : 'Open data element page'}
        <ArrowRight
          className="w-5 h-5 text-gray-500 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </SecondaryLink>
    </div>
  );

  return (
    <article
      data-testid={`result-card-${item.id}`}
      className="group relative bg-white border border-gray-100 rounded-lg p-6 transition-colors duration-200 hover:border-[#A7D129] has-[a:focus-visible]:border-[#A7D129] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-[#A7D129]"
    >
      <div className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h3 className="min-w-0 text-xl font-semibold leading-7 text-[#1A1A1A] break-words">
              <Link
                href={hrefOf(item, fromSearch)}
                data-testid={`result-link-${item.id}`}
                className="decoration-[#A7D129] decoration-2 underline-offset-4 group-hover:underline focus-visible:shadow-none after:absolute after:inset-0 after:rounded-lg"
              >
                {nameOf(item)}
              </Link>
            </h3>
            <span className={`badge ${isDataset ? 'badge-dataset' : 'badge-data-element'}`}>{item.itemType}</span>
            <span className={`badge badge-c${item.confidentialityLevel.slice(-1)}`}>{item.confidentialityLevel}</span>
          </div>

          {item.match.field === 'alias' && (
            <p className="mt-2 text-sm text-gray-600" data-testid={`result-alias-${item.id}`}>
              {/* A data element's aliases are technical names, so they are set in mono as on its page. */}
              Also known as <span className={isDataset ? 'text-gray-700' : 'font-mono text-gray-700'}>{mark(item.match.alias)}</span>
            </p>
          )}

          <p className="mt-2 text-base leading-relaxed text-gray-600 line-clamp-2">{mark(item.definition)}</p>
        </div>

        {isDataset ? (
          <DatasetPeek dataset={item} trigger={peekButton} footer={peekFooter} fromSearch={fromSearch} />
        ) : (
          <DataElementPeek element={item} trigger={peekButton} footer={peekFooter} />
        )}
      </div>

      <dl className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-8 gap-y-4">
        <Field label="Data Owner">{mark(ownerOf(item))}</Field>
        {isDataset ? (
          <>
            <Field label="Data Steward">{item.dataSteward ?? <span className="text-gray-500">N/A</span>}</Field>
            <Field label="Type">{item.type}</Field>
            <Field label="Data Elements">
              <span className="tabular-nums">{item.elementCount}</span>
            </Field>
          </>
        ) : (
          <>
            <Field label="Data Domain">{mark(item.dataDomain)}</Field>
            <Field label="Data Type">{item.dataType}</Field>
            <Field label="Used In">
              <span className="tabular-nums">{plural(item.usedInCount, 'dataset')}</span>
            </Field>
          </>
        )}
        <Field label="Updated">{item.lastUpdated}</Field>
      </dl>
    </article>
  );
};

/** A centred message for a search with nothing to show, with what to do next. */
const EmptyState = ({ testId, title, icon: Icon = SearchX, children }) => (
  <div className="py-16 text-center" data-testid={testId}>
    <Icon className="w-6 h-6 mx-auto text-gray-500" />
    <h2 className="mt-4 text-2xl font-semibold text-[#1A1A1A] break-words">{title}</h2>
    {children}
  </div>
);

const Suggestions = () => (
  <div className="mt-6 flex flex-wrap justify-center gap-3">
    {searchTerms.map((term) => (
      <Link
        key={term}
        href={`/search?q=${encodeURIComponent(term)}`}
        data-testid={`search-suggestion-${slug(term)}`}
        className="px-3 py-2 rounded-sm border border-[#A7D129] text-sm font-medium text-[#5A7416] hover:bg-[#A7D129]/10 transition-colors"
      >
        {term}
      </Link>
    ))}
  </div>
);

/**
 * Search results (PRD 6.1): one list of datasets and data elements, best match first. Tabs under the search narrow it
 * to one type, and filters behind the Filters button to confidentiality levels and owner divisions. Both live in the URL, so a filtered search can be shared.
 */
const SearchResults = ({ query, filters, results }) => {
  const [type, setType] = useState(filters.type);
  const [owners, setOwners] = useState(filters.owners);
  const [levels, setLevels] = useState(filters.levels);
  // Filters stay out of the way until asked for, or until a link arrives with some picked.
  const [showFilters, setShowFilters] = useState(filters.owners.length + filters.levels.length > 0);

  // The search as its URL says it, filters included.
  const paramsOf = (state) => {
    const params = new URLSearchParams({ q: query });
    if (state.type !== 'all') params.set('type', state.type);
    state.owners.forEach((owner) => params.append('owner', owner));
    state.levels.forEach((level) => params.append('level', level));
    return params.toString();
  };
  const fromSearch = paramsOf({ type, owners, levels });

  const update = (next) => {
    const state = { type, owners, levels, ...next };
    setType(state.type);
    setOwners(state.owners);
    setLevels(state.levels);
    window.history.replaceState(null, '', `/search?${paramsOf(state)}`);
  };

  // Each control counts the results the other controls let through.
  const byType = (id) => (item) => id === 'all' || item.itemType === TYPES.find((t) => t.id === id).itemType;
  const byOwner = (item) => owners.length === 0 || owners.includes(ownerOf(item));
  const byLevel = (item) => levels.length === 0 || levels.includes(item.confidentialityLevel);

  const shown = results.filter(byType(type)).filter(byOwner).filter(byLevel);
  const ofType = results.filter(byType(type));
  const count = (items, valueOf, values) =>
    values.map((value) => ({ value, count: items.filter((item) => valueOf(item) === value).length }));

  const ownerOptions = count(
    ofType.filter(byLevel),
    ownerOf,
    [...new Set([...ofType.map(ownerOf), ...owners])]
  ).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
  const levelOptions = count(
    ofType.filter(byOwner),
    (item) => item.confidentialityLevel,
    LEVELS.filter((level) => levels.includes(level) || ofType.some((item) => item.confidentialityLevel === level))
  );
  const activeFilters = owners.length + levels.length;
  const clearFilters = () => update({ owners: [], levels: [] });

  return (
    <div className="min-h-screen bg-white" data-testid="search-results-page">
      {/* Like a search engine: the search, then the result types under it, then the results in one column. */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-8 md:px-12 pt-6 pb-4">
            <TypewriterSearch size="medium" initialQuery={query} />
            {results.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="pill-nav" role="group" aria-label="Result type" data-testid="result-type-tabs">
                  {TYPES.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => update({ type: tab.id })}
                      aria-pressed={type === tab.id}
                      data-testid={`result-type-${tab.id}`}
                      className={type === tab.id ? 'active' : ''}
                    >
                      {tab.label}{' '}
                      <span className="tabular-nums">{results.filter(byType(tab.id)).filter(byOwner).filter(byLevel).length}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowFilters((open) => !open)}
                  aria-expanded={showFilters}
                  aria-controls="search-filters"
                  data-testid="toggle-filters-button"
                  className={`inline-flex items-center gap-2 h-11 px-4 rounded-lg text-sm font-medium transition-colors hover:bg-gray-50 ${
                    showFilters ? 'text-[#1A1A1A]' : 'text-gray-600'
                  }`}
                >
                  <SlidersHorizontal className="w-5 h-5 text-gray-500" />
                  Filters
                  {activeFilters > 0 && <span className="tabular-nums">({activeFilters})</span>}
                </button>
              </div>
            )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 md:px-12 py-8">
          {!query ? (
            <EmptyState testId="empty-search" title="Search the repository" icon={Search}>
              <p className="mt-2 text-base text-gray-600">
                Find datasets and data elements by business name, alias, definition or owner division.
              </p>
              <Suggestions />
            </EmptyState>
          ) : results.length === 0 ? (
            <EmptyState testId="no-results" title={`Nothing matches “${query}”`}>
              <p className="mt-2 text-base text-gray-600">
                Check the spelling, or search for a business name, an alias or a division.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <SecondaryLink href="/repository" data-testid="no-results-browse-link">
                  Browse the Metadata Repository
                </SecondaryLink>
                <SecondaryLink href="/metadata-submission" data-testid="no-results-add-link">
                  Add Metadata
                </SecondaryLink>
              </div>
            </EmptyState>
          ) : (
            <>
              {showFilters && (
                <div id="search-filters" className="flex flex-wrap items-center gap-3 mb-6" data-testid="search-filters">
                  <FilterMenu
                    title="Confidentiality"
                    name="level"
                    options={levelOptions}
                    selected={levels}
                    onChange={(next) => update({ levels: next })}
                    renderLabel={(value) => <span className={`badge badge-c${value.slice(-1)}`}>{value}</span>}
                  />
                  <FilterMenu
                    title="Data Owner"
                    name="owner"
                    options={ownerOptions}
                    selected={owners}
                    onChange={(next) => update({ owners: next })}
                  />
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

              <p className="mb-4 text-sm text-gray-600" data-testid="results-count" aria-live="polite">
                {shown.length === results.length ? plural(results.length, 'result') : `${shown.length} of ${plural(results.length, 'result')}`}{' '}
                for <span className="font-semibold text-[#1A1A1A]">“{query}”</span>
              </p>

              {shown.length > 0 ? (
                <ol className="space-y-4" data-testid="results-list">
                  {shown.map((item) => (
                    <li key={item.id}>
                      <ResultCard item={item} query={query.trim()} fromSearch={fromSearch} />
                    </li>
                  ))}
                </ol>
              ) : (
                <EmptyState testId="no-filtered-results" title="No results with these filters">
                  <p className="mt-2 text-base text-gray-600">
                    {plural(results.length, 'result')} match “{query}” without them.
                  </p>
                  <button
                    type="button"
                    onClick={() => update({ type: 'all', owners: [], levels: [] })}
                    data-testid="reset-filters-button"
                    className="mt-6 inline-flex items-center justify-center h-12 px-6 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 transition-colors"
                  >
                    Show all results
                  </button>
                </EmptyState>
              )}
            </>
          )}
      </div>
    </div>
  );
};

export default SearchResults;
