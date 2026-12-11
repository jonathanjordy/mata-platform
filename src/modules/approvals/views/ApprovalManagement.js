'use client';

import { useState } from 'react';
import { Check, ChevronRight, Clock, Filter, Search } from 'lucide-react';
import Field from '@/components/Field';

const statusColors = {
  'Waiting for Approval': 'bg-blue-50 text-blue-700 border-blue-200',
  Approved: 'bg-green-50 text-green-700 border-green-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
};

/** One approver and whether they have approved yet. */
const Approver = ({ name, status }) => {
  const approved = status === 'approved';
  const Icon = approved ? Check : Clock;
  const label = approved ? 'Approved' : 'Pending';
  return (
    <span className="flex items-start gap-2">
      <Icon
        className={`w-4 h-4 mt-0.5 shrink-0 ${approved ? 'text-[#5A7416]' : 'text-gray-500'}`}
        aria-hidden="true"
      />
      <span className="min-w-0">
        {name}
        <span className="block text-xs text-gray-500">{label}</span>
      </span>
    </span>
  );
};

/** One row of either list: its id and date, its facts in columns, and the View button. */
const RequestCard = ({ id, date, columns, testId, children }) => (
  <li
    className="grid grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[11rem_minmax(0,1fr)_auto] items-start gap-x-6 gap-y-4 bg-white border border-gray-200 rounded-lg p-6 hover:border-[#A7D129] transition-colors"
    data-testid={testId}
  >
    <div>
      <h2 className="text-base font-semibold text-[#1A1A1A]">{id}</h2>
      <p className="mt-1 text-xs text-gray-500">Submitted on {date}</p>
    </div>
    <dl
      className={`col-span-full lg:col-span-1 lg:col-start-2 lg:row-start-1 grid grid-cols-1 sm:grid-cols-2 ${columns} gap-x-6 gap-y-4`}
    >
      {children}
    </dl>
    <button
      type="button"
      className="col-start-2 row-start-1 lg:col-start-3 flex items-center gap-2 h-11 px-4 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 transition-colors"
      aria-label={`View ${id}`}
      data-testid={`view-button-${id}`}
    >
      View
      <ChevronRight className="w-4 h-4" aria-hidden="true" />
    </button>
  </li>
);

const ApprovalManagement = ({ submissions, incomingApprovals }) => {
  const [activeTab, setActiveTab] = useState('outgoing');
  const [searchQuery, setSearchQuery] = useState('');

  const query = searchQuery.trim().toLowerCase();
  const matches = (...texts) => texts.some((text) => text.toLowerCase().includes(query));

  const filteredSubmissions = submissions.filter((submission) => matches(submission.id, submission.checker.name));
  const filteredIncoming = incomingApprovals.filter((item) => matches(item.id, item.dataSteward, item.division));
  const isEmpty = (activeTab === 'outgoing' ? filteredSubmissions : filteredIncoming).length === 0;

  const tab = (id, label) => (
    <button
      type="button"
      onClick={() => setActiveTab(id)}
      className={activeTab === id ? 'active' : ''}
      aria-pressed={activeTab === id}
      data-testid={`tab-${id}`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-white" data-testid="approval-management-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A] mb-2">Approval Management</h1>
          <p className="text-gray-600">Manage and track submission approvals</p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="pill-nav self-start" data-testid="approval-tabs">
            {tab('outgoing', 'Outgoing Submission')}
            {tab('incoming', 'Incoming Approval')}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 lg:w-80">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search submissions..."
                aria-label="Search submissions"
                className="w-full h-12 pl-12 pr-4 bg-white border border-gray-200 rounded-lg text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent"
                data-testid="approval-search-input"
              />
            </div>
            <button
              type="button"
              className="flex items-center gap-2 h-12 px-4 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 transition-colors"
              data-testid="filter-button"
            >
              <Filter className="w-4 h-4" aria-hidden="true" />
              Filter
            </button>
          </div>
        </div>

        {isEmpty ? (
          <p className="py-12 text-center text-sm text-gray-500">
            {query
              ? `Nothing here matches "${searchQuery}". Try an ID or a name.`
              : activeTab === 'outgoing'
                ? 'You have no submissions yet.'
                : 'Nothing is waiting for your approval.'}
          </p>
        ) : (
          <ul className="space-y-4">
            {activeTab === 'outgoing'
              ? filteredSubmissions.map((submission) => (
                  <RequestCard
                    key={submission.id}
                    id={submission.id}
                    date={submission.date}
                    columns="lg:grid-cols-4"
                    testId={`submission-card-${submission.id}`}
                  >
                    <Field label="Submission Type">{submission.type}</Field>
                    <Field label="Checker">
                      <Approver {...submission.checker} />
                    </Field>
                    <Field label="Data Owner">
                      <span className="flex flex-col gap-2">
                        {submission.dataOwners.map((owner) => (
                          <Approver key={owner.name} {...owner} />
                        ))}
                      </span>
                    </Field>
                    <Field label="Metadata Specialist">
                      <Approver {...submission.metadataSpecialist} />
                    </Field>
                  </RequestCard>
                ))
              : filteredIncoming.map((item) => (
                  <RequestCard
                    key={item.id}
                    id={item.id}
                    date={item.date}
                    columns="lg:grid-cols-3"
                    testId={`incoming-card-${item.id}`}
                  >
                    <Field label="Status">
                      <span className={`badge ${statusColors[item.status]}`}>{item.status}</span>
                    </Field>
                    <Field label="Data Steward">{item.dataSteward}</Field>
                    <Field label="Division">{item.division}</Field>
                  </RequestCard>
                ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ApprovalManagement;
