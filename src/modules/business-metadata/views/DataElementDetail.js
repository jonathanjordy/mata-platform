'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import Field from '@/components/Field';
import FieldGroup from '@/components/FieldGroup';
import GovernanceSidebar from './GovernanceSidebar';
import { ArrowLeft, Edit, Archive, Search, CheckCircle, XCircle } from 'lucide-react';

const DataElementDetail = ({ dataElement, sourceDataset }) => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const { relationships, operationalMetadata, governance } = dataElement;

  // Build dynamic breadcrumbs based on where user came from
  const buildBreadcrumbs = () => {
    const baseCrumbs = [
      { label: 'Metadata Repository', href: '/repository?tab=elements' }
    ];

    if (sourceDataset) {
      // User came from a dataset detail page
      return [
        ...baseCrumbs,
        { label: 'Datasets', href: '/repository?tab=datasets' },
        { label: sourceDataset.name, href: `/repository/dataset/${sourceDataset.id}` },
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

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="data-element-detail-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Breadcrumbs */}
        <Breadcrumbs items={buildBreadcrumbs()} />

        {/* Header Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8" data-testid="header-actions">
          <button
            onClick={() => router.push('/repository?tab=elements')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors"
            data-testid="back-button"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Metadata Repository
          </button>
          <div className="flex flex-wrap items-center gap-3">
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
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_18rem] gap-6">
          {/* Left Column - Main Content */}
          <div className="min-w-0 space-y-6">
            {/* Section 1: Data Element Information */}
            <div className="bg-white rounded-lg border border-gray-200 p-8" data-testid="element-info">
              <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A]">{dataElement.name}</h1>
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
                <Field label="Data Producer">{governance.dataProducerDivision}</Field>
                <Field label="Data Domain">{dataElement.dataDomain}</Field>
                <Field label="Category">{dataElement.category}</Field>
              </FieldGroup>

              <FieldGroup title="Data Format" testId="group-data-format">
                <Field label="Data Type">{dataElement.dataType}</Field>
                <Field label="Length">{dataElement.length}</Field>
                <Field label="Example" className="sm:col-span-2">
                  <code className="inline-block max-w-full px-3 py-1 bg-gray-50 rounded-lg border border-gray-200">
                    {dataElement.example}
                  </code>
                </Field>
              </FieldGroup>

              <FieldGroup title="Business Rules" testId="group-business-rules">
                <Field label="Business Logic" className="col-span-full">
                  {dataElement.businessLogic}
                </Field>
                <Field label="Formulation" className="col-span-full">
                  <code className="inline-block max-w-full px-3 py-2 bg-gray-50 rounded-lg border border-gray-200">
                    {dataElement.formulation}
                  </code>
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
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">
                          Entity Name
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">
                          Entity Type
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500">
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
                                router.push(`/repository/dataset/${rel.entityId}`);
                              } else {
                                // Preserve breadcrumb when navigating to another element from this element
                                router.push(`/repository/element/${rel.entityId}${sourceDataset ? `?fromDataset=${sourceDataset.id}` : ''}`);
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
                
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                  <Field label="Backup Criteria">{operationalMetadata.backupCriteria}</Field>
                  <Field label="Restore Criteria">{operationalMetadata.restoreCriteria}</Field>
                  <Field label="Logs Criteria">{operationalMetadata.logsCriteria}</Field>
                  <Field label="SLA Rules">{operationalMetadata.slaRules}</Field>
                </dl>
              </div>
            )}
          </div>

          {/* Right Column - Governance Sidebar */}
          <GovernanceSidebar
            governance={governance}
            ownerDivision={dataElement.dataOwner}
            confidentialityLevel={dataElement.confidentialityLevel}
          />
        </div>
      </div>
    </div>
  );
};

export default DataElementDetail;
