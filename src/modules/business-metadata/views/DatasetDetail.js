'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ArchivedBadge from '@/components/ArchivedBadge';
import ArchivedNotice from '@/components/ArchivedNotice';
import DefinitionCell from '@/components/DefinitionCell';
import Breadcrumbs from '@/components/Breadcrumbs';
import Field from '@/components/Field';
import FieldGroup from '@/components/FieldGroup';
import { backToSearch, withSearch } from '../searchLink';
import GovernanceSidebar from './GovernanceSidebar';
import TechnicalMetadata from './TechnicalMetadata';
import { ArrowLeft, Search } from 'lucide-react';

/** A dataset's page. `fromSearch` is the search it was opened from, if any: Back then returns to those results. */
const DatasetDetail = ({ dataset, fromSearch = null }) => {
  const router = useRouter();
  const search = backToSearch(fromSearch);
  const [searchQuery, setSearchQuery] = useState('');

  const { aliases, governance, linkedElements } = dataset;

  // Filter linked elements by search
  const filteredElements = linkedElements.filter(item => {
    const query = searchQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(query) ||
      item.definition.toLowerCase().includes(query) ||
      item.dataOwner.toLowerCase().includes(query)
    );
  });

  const getConfidentialityBadge = (level) => {
    const number = level.slice(-1);
    return `badge badge-c${number}`;
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="dataset-detail-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={
            search
              ? [{ label: 'Search Results', href: search.href }, { label: dataset.title }]
              : [
                  { label: 'Metadata Repository', href: '/repository?tab=datasets' },
                  { label: 'Datasets', href: '/repository?tab=datasets' },
                  { label: dataset.title },
                ]
          }
        />

        {/* Header Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8" data-testid="header-actions">
          <button
            onClick={() => router.push(search?.href ?? '/repository?tab=datasets')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors"
            data-testid="back-button"
          >
            <ArrowLeft className="w-4 h-4" />
            {search ? 'Back to Search Results' : 'Back to Metadata Repository'}
          </button>
        </div>

        {/* PRD AP-54: an archived dataset's page still opens, marked as such. */}
        {dataset.archive && <ArchivedNotice archive={dataset.archive} noun="dataset" />}

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_18rem] gap-6">
          {/* Left Column - Main Content */}
          <div className="min-w-0 space-y-6">
            {/* Section 1: Dataset Information */}
            <div className="bg-white rounded-lg border border-gray-200 p-8" data-testid="dataset-info">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A]">{dataset.title}</h1>
                {dataset.archive && <ArchivedBadge testId="dataset-archived-badge" />}
              </div>
              <p className="mt-3 text-base leading-relaxed text-gray-600">{dataset.definition}</p>

              {aliases.length > 0 && (
                <dl className="mt-6">
                  <Field label="Aliases">
                    <div className="flex flex-wrap gap-2 mt-1">
                      {aliases.map((alias, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-gray-50 text-gray-700 text-sm rounded-lg border border-gray-200"
                          data-testid={`alias-${index}`}
                        >
                          {alias}
                        </span>
                      ))}
                    </div>
                  </Field>
                </dl>
              )}

              <FieldGroup title="Overview" testId="group-overview">
                <Field label="Data Owner">{dataset.ownerDivision}</Field>
                <Field label="Data Type">
                  <span className="badge badge-dataset">{dataset.type}</span>
                </Field>
              </FieldGroup>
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
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">
                          Data Element Title
                        </th>
                        <th className="w-[32%] min-w-64 px-6 py-4 text-left text-xs font-semibold text-gray-500">
                          Definition
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">
                          Type
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">
                          Data Owner
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">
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
                            onClick={() => router.push(withSearch(`/repository/element/${element.id}?fromDataset=${dataset.id}`, fromSearch))}
                            data-testid={`linked-element-${element.id}`}
                          >
                            <td className="px-6 py-4">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium text-[#1A1A1A]">{element.name}</span>
                                {element.archived && <ArchivedBadge testId={`linked-element-archived-${element.id}`} />}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <DefinitionCell definition={element.definition} />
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

            {/* Section 3: Technical Metadata */}
            <TechnicalMetadata value={dataset.technicalMetadata} />
          </div>

          {/* Right Column - Governance Sidebar */}
          <GovernanceSidebar
            governance={governance}
            confidentialityLevel={dataset.confidentialityLevel}
          />
        </div>
      </div>
    </div>
  );
};

export default DatasetDetail;
