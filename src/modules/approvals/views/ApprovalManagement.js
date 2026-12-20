'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, Search } from 'lucide-react';
import Field from '@/components/Field';
import { KindBadge, Person, StatusBadge, TicketLink, formatDate } from './TicketParts';

const KIND_FILTERS = [
  { value: 'all', label: 'All tickets' },
  { value: 'dataset', label: 'Dataset tickets' },
  { value: 'data_element', label: 'Data element tickets' },
];

const countOf = (ticket) => `${ticket.itemCount} data element${ticket.itemCount === 1 ? '' : 's'}`;

/** One ticket. The columns line up from card to card, on both tabs. */
const TicketCard = ({ ticket, showSubmitter, tab }) => (
  <li
    className="grid grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[13rem_minmax(0,1fr)_12rem_11rem_auto] items-start gap-x-6 gap-y-5 bg-white border border-gray-200 rounded-lg p-6 hover:border-[#A7D129] transition-colors duration-200"
    data-testid={`ticket-card-${ticket.id}`}
  >
    <div className="min-w-0">
      <h3 className="text-base font-semibold text-[#1A1A1A] break-words">{ticket.id}</h3>
      <p className="mt-1 text-xs text-gray-500">{formatDate(ticket.submittedAt)}</p>
      <p className="mt-3">
        <KindBadge kind={ticket.kind} />
      </p>
    </div>

    <dl className="contents">
      <Field
        label={ticket.datasetName ? 'Dataset' : 'Data Element'}
        className="col-span-full lg:col-span-1 lg:col-start-2 lg:row-start-1"
      >
        <span className="block font-medium break-words">{ticket.datasetName ?? ticket.elementName}</span>
        {ticket.kind === 'data_element' && ticket.datasetName && (
          <span className="block text-xs text-gray-500">{countOf(ticket)}</span>
        )}
        {ticket.type === 'Edit' && <span className="block text-xs text-gray-500">Changes to the repository</span>}
      </Field>
      {showSubmitter ? (
        <Field label="Submitted By" className="lg:col-start-3 lg:row-start-1">
          <Person name={ticket.submittedBy} division={ticket.submittedByDivision} />
        </Field>
      ) : (
        <Field label="Linked Ticket" className="lg:col-start-3 lg:row-start-1">
          {ticket.linkedId ? <TicketLink id={ticket.linkedId} testId={`linked-link-${ticket.id}`} /> : 'None'}
        </Field>
      )}
      <Field label="Status" className="lg:col-start-4 lg:row-start-1">
        <StatusBadge status={ticket.status} waitingForDataset={ticket.waitingForDataset} />
      </Field>
    </dl>

    <Link
      href={`/approval-management/${ticket.id}?from=${tab}`} // So its Back button returns to this tab
      className="col-start-2 row-start-1 lg:col-start-5 inline-flex items-center h-11 px-4 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 active:translate-y-px transition-colors"
      aria-label={`View ${ticket.id}`}
      data-testid={`view-button-${ticket.id}`}
    >
      View
    </Link>
  </li>
);

const ApprovalManagement = ({ tickets }) => {
  // The tab lives in the address (?tab=incoming), so coming back to this page opens the tab you left.
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') === 'incoming' ? 'incoming' : 'outgoing';
  const setActiveTab = (tab) => window.history.pushState(null, '', `?tab=${tab}`);
  const [searchQuery, setSearchQuery] = useState('');
  const [kind, setKind] = useState('all');
  // Sections the person opened or closed themselves, by tab and title. The rest follow the default below.
  const [toggled, setToggled] = useState({});

  const query = searchQuery.trim().toLowerCase();
  const shown = (ticket) =>
    (kind === 'all' || ticket.kind === kind) &&
    [ticket.id, ticket.datasetName ?? ticket.elementName, ticket.submittedBy, ticket.type].some((text) =>
      text?.toLowerCase().includes(query)
    );

  // What needs someone comes first.
  const outgoing = tickets.outgoing.filter(shown);
  const groups = (
    activeTab === 'outgoing'
      ? [
          { title: 'Needs Your Action', items: outgoing.filter(({ status }) => ['rejected', 'retracted'].includes(status)) },
          { title: 'In Progress', items: outgoing.filter(({ status }) => status === 'waiting') },
          {
            title: 'Concluded',
            items: outgoing.filter(({ status }) => ['approved', 'archived', 'cancelled'].includes(status)),
          },
        ]
      : [
          { title: 'Waiting for Your Approval', items: tickets.waiting.filter(shown) },
          { title: 'Decided by You', items: tickets.decided.filter(shown) },
        ]
  ).filter(({ items }) => items.length > 0);

  const tab = (id, label, count = 0) => (
    <button
      type="button"
      onClick={() => setActiveTab(id)}
      className={`relative inline-flex items-center justify-center gap-2 ${activeTab === id ? 'active' : ''}`}
      aria-pressed={activeTab === id}
      data-testid={`tab-${id}`}
    >
      {label}
      {count > 0 && (
        <span
          className={`absolute -top-3 right-0 sm:static flex items-center justify-center min-w-5 h-5 px-1 border rounded-full text-xs font-semibold text-[#1A1A1A] ${
            activeTab === id ? 'bg-white border-gray-200' : 'bg-[#A7D129] border-[#A7D129]'
          }`}
          data-testid={`tab-${id}-count`}
        >
          {count}
          <span className="sr-only"> waiting</span>
        </span>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-white" data-testid="approval-management-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A] mb-2">Approval Management</h1>
          <p className="text-gray-600">Follow your submissions and decide on the ones waiting for you</p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="pill-nav self-start" data-testid="approval-tabs">
            {tab('outgoing', 'Outgoing Submission')}
            {tab('incoming', 'Incoming Approval', tickets.waiting.length)}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 lg:w-80">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by ID, dataset or submitter"
                aria-label="Search tickets"
                className="w-full h-12 pl-12 pr-4 bg-white border border-gray-200 rounded-lg text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent"
                data-testid="approval-search-input"
              />
            </div>
            <div className="relative sm:w-56">
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value)}
                aria-label="Ticket type"
                className="w-full h-12 appearance-none bg-white border border-gray-200 rounded-lg pl-4 pr-10 text-base sm:text-sm text-[#1A1A1A] hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent transition-colors"
                data-testid="ticket-kind-filter"
              >
                {KIND_FILTERS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {groups.length === 0 ? (
          <p className="py-12 text-center text-sm text-gray-500" data-testid="approval-empty">
            {query || kind !== 'all'
              ? 'No tickets match. Try another ID, dataset or ticket type.'
              : activeTab === 'outgoing'
                ? 'You have not submitted anything yet. Tickets appear here once you send Add Metadata.'
                : 'Nothing is waiting for your approval.'}
          </p>
        ) : (
          <div className="space-y-4">
            {groups.map(({ title, items }, index) => {
              // Only the first section starts open, unless a search or filter is on: then every match shows.
              const key = `${activeTab}:${title}`;
              const isOpen = toggled[key] ?? (index === 0 || Boolean(query) || kind !== 'all');
              const id = `section-${key.replace(/\W+/g, '-').toLowerCase()}`;
              return (
                <section key={key}>
                  <h2>
                    <button
                      type="button"
                      onClick={() => setToggled((current) => ({ ...current, [key]: !isOpen }))}
                      className="flex items-center gap-2 w-full h-12 -mx-2 px-2 rounded-lg text-left text-base font-semibold text-[#1A1A1A] hover:bg-gray-50 transition-colors"
                      aria-expanded={isOpen}
                      aria-controls={id}
                      data-testid={`${id}-toggle`}
                    >
                      <ChevronDown
                        className={`w-5 h-5 shrink-0 text-gray-500 transition-transform ${isOpen ? '' : '-rotate-90'}`}
                        aria-hidden="true"
                      />
                      {title} ({items.length})
                    </button>
                  </h2>
                  {isOpen && (
                    <ul id={id} className="mt-4 space-y-4">
                      {items.map((ticket) => (
                        <TicketCard
                          key={ticket.id}
                          ticket={ticket}
                          showSubmitter={activeTab === 'incoming'}
                          tab={activeTab}
                        />
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApprovalManagement;
