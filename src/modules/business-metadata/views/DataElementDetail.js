'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ArchivedBadge from '@/components/ArchivedBadge';
import ArchivedNotice from '@/components/ArchivedNotice';
import Breadcrumbs from '@/components/Breadcrumbs';
import Field, { CodeValue } from '@/components/Field';
import FieldGroup from '@/components/FieldGroup';
import { backToSearch, withSearch } from '../searchLink';
import GovernanceSidebar from './GovernanceSidebar';
import TechnicalMetadata from './TechnicalMetadata';
import { ArrowLeft, Search, CheckCircle, XCircle } from 'lucide-react';

// The operational facts, one per row, in this order.
const OPERATIONAL_FIELDS = [
  { key: 'backupCriteria', label: 'Backup Criteria' },
  { key: 'restoreCriteria', label: 'Restore Criteria' },
  { key: 'logsCriteria', label: 'Logs Criteria' },
  { key: 'slaRules', label: 'SLA Rules' },
];

/**
 * A data element's page. `sourceDataset` is the dataset page it was opened from, and `fromSearch` the search, if any:
 * Back then returns to those results.
 */
const DataElementDetail = ({ dataElement, sourceDataset, fromSearch = null }) => {
  const router = useRouter();
  const search = backToSearch(fromSearch);
  const [searchQuery, setSearchQuery] = useState('');

  const { usedInDatasets, operationalMetadata, governance } = dataElement;

  // Build dynamic breadcrumbs based on where user came from
  const buildBreadcrumbs = () => {
    if (search) {
      // User came from Search, maybe through a dataset page
      return [
        { label: 'Search Results', href: search.href },
        ...(sourceDataset
          ? [{ label: sourceDataset.title, href: withSearch(`/repository/dataset/${sourceDataset.id}`, fromSearch) }]
          : []),
        { label: dataElement.name },
      ];
    }
    const baseCrumbs = [
      { label: 'Metadata Repository', href: '/repository?tab=elements' }
    ];

    if (sourceDataset) {
      // User came from a dataset detail page
      return [
        ...baseCrumbs,
        { label: 'Datasets', href: '/repository?tab=datasets' },
        { label: sourceDataset.title, href: `/repository/dataset/${sourceDataset.id}` },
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

  const query = searchQuery.toLowerCase();
  const filteredDatasets = usedInDatasets.filter((dataset) =>
    [dataset.title, dataset.type, dataset.ownerDivision].some((field) => field.toLowerCase().includes(query))
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="data-element-detail-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Breadcrumbs */}
        <Breadcrumbs items={buildBreadcrumbs()} />

        {/* Header Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8" data-testid="header-actions">
          <button
            onClick={() => router.push(search?.href ?? '/repository?tab=elements')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors"
            data-testid="back-button"
          >
            <ArrowLeft className="w-4 h-4" />
            {search ? 'Back to Search Results' : 'Back to Metadata Repository'}
          </button>
        </div>

        {/* PRD AP-54: an archived data element's page still opens, marked as such. */}
        {dataElement.archive && <ArchivedNotice archive={dataElement.archive} noun="data element" />}

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_18rem] gap-6">
          {/* Left Column - Main Content */}
          <div className="min-w-0 space-y-6">
            {/* Section 1: Data Element Information */}
            <div className="bg-white rounded-lg border border-gray-200 p-8" data-testid="element-info">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A]">{dataElement.name}</h1>
                {dataElement.archive && <ArchivedBadge testId="element-archived-badge" />}
              </div>
              <p className="mt-3 text-base leading-relaxed text-gray-600">{dataElement.definition}</p>

              {dataElement.aliases && dataElement.aliases.length > 0 && (
                <dl className="mt-6">
                  <Field label="Aliases">
                    <div className="flex flex-wrap gap-2 mt-1">
                      {dataElement.aliases.map((alias, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-gray-50 text-gray-700 text-sm rounded-lg font-mono border border-gray-200"
                          data-testid={`alias-${index}`}
                        >
                          {alias}
                        </span>
                      ))}
                    </div>
                  </Field>
                </dl>
              )}

              <FieldGroup title="Business Context" testId="group-business-context">
                <Field label="Data Owner">{dataElement.dataOwner}</Field>
                <Field label="Data Producer">{governance.dataProducer}</Field>
                <Field label="Data Domain">{dataElement.dataDomain}</Field>
              </FieldGroup>

              <FieldGroup title="Data Format" testId="group-data-format">
                <Field label="Data Type">{dataElement.dataType}</Field>
                <Field label="Length">{dataElement.length}</Field>
                <Field label="Example" className="sm:col-span-2">
                  <CodeValue>{dataElement.example}</CodeValue>
                </Field>
              </FieldGroup>

              <FieldGroup title="Business Rules" testId="group-business-rules">
                <Field label="Business Logic" className="col-span-full">
                  {dataElement.businessLogic}
                </Field>
                <Field label="Formulation" className="col-span-full">
                  <CodeValue>{dataElement.formulation}</CodeValue>
                </Field>
              </FieldGroup>

              <FieldGroup title="Privacy and Retention" testId="group-privacy-retention">
                <Field label="Is PII">
                  <span
                    className={`flex items-center gap-2 font-medium ${dataElement.isPII ? 'text-red-600' : 'text-green-700'}`}
                  >
                    {dataElement.isPII ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                    {dataElement.isPII ? 'Contains PII' : 'Non PII'}
                  </span>
                </Field>
                <Field label="Data Retention" className="xl:col-span-3">{dataElement.dataRetention}</Field>
              </FieldGroup>
            </div>

            {/* Section 2: Used in Datasets */}
            <div className="bg-white rounded-lg border border-gray-200 p-8" data-testid="used-in-datasets">
              <div className="flex items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl font-semibold text-[#1A1A1A]">Used in Datasets</h2>
                <span className="text-sm text-gray-500" data-testid="used-in-datasets-count">
                  {usedInDatasets.length} {usedInDatasets.length === 1 ? 'dataset' : 'datasets'}
                </span>
              </div>

              {/* Local Search */}
              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by dataset name, type or owner"
                  aria-label="Search datasets"
                  data-testid="used-in-datasets-search"
                  className="w-full h-12 pl-12 pr-4 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent focus:bg-white transition-colors"
                />
              </div>

              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Dataset Name</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Dataset Type</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Data Owner</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">Confidentiality</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {filteredDatasets.length > 0 ? (
                        filteredDatasets.map((dataset) => (
                          <tr
                            key={dataset.id}
                            className="hover:bg-gray-50 transition-colors cursor-pointer"
                            onClick={() => router.push(withSearch(`/repository/dataset/${dataset.id}`, fromSearch))}
                            data-testid={`used-in-dataset-${dataset.id}`}
                          >
                            <td className="px-6 py-4">
                              <Link
                                href={withSearch(`/repository/dataset/${dataset.id}`, fromSearch)}
                                onClick={(event) => event.stopPropagation()}
                                className="font-medium text-[#1A1A1A] underline-offset-4 decoration-2 decoration-[#A7D129] hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129]"
                                data-testid={`used-in-dataset-link-${dataset.id}`}
                              >
                                {dataset.title}
                              </Link>
                              {dataset.archived && (
                                <span className="ml-2 align-middle">
                                  <ArchivedBadge testId={`used-in-dataset-archived-${dataset.id}`} />
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <span className="badge badge-dataset">{dataset.type}</span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">{dataset.ownerDivision}</td>
                            <td className="px-6 py-4">
                              <span className={`badge badge-c${dataset.confidentialityLevel.slice(-1)}`}>
                                {dataset.confidentialityLevel}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="px-6 py-12 text-center text-sm text-gray-500">
                            {usedInDatasets.length > 0
                              ? 'No datasets match your search.'
                              : 'No dataset in the repository uses this data element yet.'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Section 3: Technical Metadata */}
            <TechnicalMetadata value={dataElement.technicalMetadata} />

            {/* Section 4: Operational Metadata */}
            {operationalMetadata && (
              <div className="bg-white rounded-lg border border-gray-200 p-8" data-testid="operational-metadata">
                <h2 className="text-2xl font-semibold text-[#1A1A1A] mb-2">Operational Metadata</h2>

                {/* One fact per row: a title in ink, its paragraph in gray under it. */}
                <dl className="divide-y divide-gray-200">
                  {OPERATIONAL_FIELDS.map(({ key, label }) => (
                    <div key={key} className="min-w-0 py-6 last:pb-0" data-testid={`operational-${key}`}>
                      <dt className="text-base font-semibold text-[#1A1A1A]">{label}</dt>
                      <dd className="mt-2 text-sm leading-relaxed text-gray-600 break-words">
                        {operationalMetadata[key] || <span className="text-gray-500">Not set</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>

          {/* Right Column - Governance Sidebar */}
          <GovernanceSidebar
            governance={governance}
            confidentialityLevel={dataElement.confidentialityLevel}
          />
        </div>
      </div>
    </div>
  );
};

export default DataElementDetail;
