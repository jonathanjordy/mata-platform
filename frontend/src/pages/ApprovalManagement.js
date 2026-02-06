import React, { useState } from 'react';
import Layout from '../components/Layout';
import { Search, Filter, ChevronRight, Check, Clock } from 'lucide-react';

const ApprovalManagement = () => {
  const [activeTab, setActiveTab] = useState('outgoing');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data for submissions
  const submissions = [
    {
      id: 'DG-ED-100',
      date: '1 July 2023',
      type: 'Deletion',
      checker: { name: 'John Doe', status: 'approved' },
      dataOwners: [
        { name: 'RPT', status: 'pending' },
        { name: 'PPM', status: 'pending' }
      ],
      metadataSpecialist: { name: 'June Doe', status: 'pending' },
      deptHead: { name: 'Jack Doe', status: 'pending' }
    },
    {
      id: 'DG-ED-101',
      date: '3 July 2023',
      type: 'Submission',
      checker: { name: 'Sarah Smith', status: 'approved' },
      dataOwners: [
        { name: 'Finance', status: 'approved' }
      ],
      metadataSpecialist: { name: 'Mike Johnson', status: 'approved' },
      deptHead: { name: 'Lisa Brown', status: 'pending' }
    },
    {
      id: 'DG-ED-102',
      date: '5 July 2023',
      type: 'Archival',
      checker: { name: 'Tom Wilson', status: 'approved' },
      dataOwners: [
        { name: 'IT', status: 'pending' },
        { name: 'OPS', status: 'pending' }
      ],
      metadataSpecialist: { name: 'Emma Davis', status: 'pending' },
      deptHead: { name: 'Robert Lee', status: 'pending' }
    },
    {
      id: 'DG-ED-103',
      date: '8 July 2023',
      type: 'Submission',
      checker: { name: 'Alice Chen', status: 'approved' },
      dataOwners: [
        { name: 'HR', status: 'approved' }
      ],
      metadataSpecialist: { name: 'David Kim', status: 'approved' },
      deptHead: { name: 'Nancy Wu', status: 'approved' }
    },
    {
      id: 'DG-ED-104',
      date: '10 July 2023',
      type: 'Unarchival',
      checker: { name: 'Peter Jones', status: 'approved' },
      dataOwners: [
        { name: 'Marketing', status: 'pending' }
      ],
      metadataSpecialist: { name: 'Sophie Taylor', status: 'pending' },
      deptHead: { name: 'Chris Martin', status: 'pending' }
    },
    {
      id: 'DG-ED-105',
      date: '12 July 2023',
      type: 'Deletion',
      checker: { name: 'Rachel Green', status: 'approved' },
      dataOwners: [
        { name: 'Legal', status: 'approved' },
        { name: 'Compliance', status: 'pending' }
      ],
      metadataSpecialist: { name: 'Monica White', status: 'approved' },
      deptHead: { name: 'Ross Blue', status: 'pending' }
    }
  ];

  // Mock data for incoming approvals
  const incomingApprovals = [
    {
      id: 'DG-IN-200',
      date: '2 July 2023',
      status: 'Waiting for Approval',
      dataSteward: 'Budi Santoso',
      division: 'Direktorat Keuangan',
      type: 'Submission'
    },
    {
      id: 'DG-IN-201',
      date: '4 July 2023',
      status: 'Approved',
      dataSteward: 'Ani Wijaya',
      division: 'Divisi Wealth Management',
      type: 'Deletion'
    },
    {
      id: 'DG-IN-202',
      date: '6 July 2023',
      status: 'Rejected',
      dataSteward: 'Dewi Lestari',
      division: 'Divisi Kartu Kredit',
      type: 'Archival'
    },
    {
      id: 'DG-IN-203',
      date: '9 July 2023',
      status: 'Waiting for Approval',
      dataSteward: 'Eko Prasetyo',
      division: 'Divisi Operasional',
      type: 'Submission'
    },
    {
      id: 'DG-IN-204',
      date: '11 July 2023',
      status: 'Approved',
      dataSteward: 'Siti Rahayu',
      division: 'Direktorat Keuangan',
      type: 'Unarchival'
    },
    {
      id: 'DG-IN-205',
      date: '14 July 2023',
      status: 'Rejected',
      dataSteward: 'Ahmad Fauzi',
      division: 'Divisi IT',
      type: 'Deletion'
    }
  ];

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Waiting for Approval':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Approved':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'Rejected':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getTypeBadgeClass = (type) => {
    switch (type) {
      case 'Deletion':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'Archival':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'Submission':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Unarchival':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const filteredSubmissions = submissions.filter(submission =>
    submission.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    submission.checker.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredIncoming = incomingApprovals.filter(item =>
    item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.dataSteward.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.division.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout>
      <div className="min-h-screen bg-white" data-testid="approval-management-page">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Approval Management</h1>
            <p className="text-gray-600">Manage and track submission approvals</p>
          </div>

          {/* Tabs and Controls */}
          <div className="flex items-center justify-between mb-6">
            {/* Pill Tab Navigation */}
            <div className="pill-nav" data-testid="approval-tabs">
              <button
                onClick={() => setActiveTab('outgoing')}
                className={activeTab === 'outgoing' ? 'active' : ''}
                data-testid="tab-outgoing"
              >
                Outgoing Submission
              </button>
              <button
                onClick={() => setActiveTab('incoming')}
                className={activeTab === 'incoming' ? 'active' : ''}
                data-testid="tab-incoming"
              >
                Incoming Approval
              </button>
            </div>

            {/* Search and Filter */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Looking for a specific submission?"
                  className="w-80 h-12 pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent"
                  data-testid="approval-search-input"
                />
              </div>
              <button
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-600"
                data-testid="filter-button"
              >
                <Filter className="w-4 h-4" />
                Filter
              </button>
            </div>
          </div>

          {/* Outgoing Submissions List */}
          {activeTab === 'outgoing' && (
          <div className="space-y-4">
            {filteredSubmissions.length > 0 ? (
              filteredSubmissions.map((submission) => (
                <div
                  key={submission.id}
                  className="bg-white border border-gray-200 rounded-lg p-6 hover:border-[#A7D129] transition-all hover:shadow-sm"
                  data-testid={`submission-card-${submission.id}`}
                >
                  <div className="grid grid-cols-12 gap-4 items-center">
                    {/* Column 1: ID and Date */}
                    <div className="col-span-2">
                      <div className="font-bold text-[#1A1A1A] mb-1">{submission.id}</div>
                      <div className="text-xs text-gray-500">Submitted on {submission.date}</div>
                    </div>

                    {/* Column 2: Submission Type */}
                    <div className="col-span-1">
                      <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Submission Type</div>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getTypeBadgeClass(submission.type)}`}
                      >
                        {submission.type}
                      </span>
                    </div>

                    {/* Column 3: Checker */}
                    <div className="col-span-2">
                      <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Checker</div>
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm border ${
                          submission.checker.status === 'approved'
                            ? 'bg-green-100 text-green-700 border-green-200'
                            : 'bg-gray-50 text-gray-700 border-gray-200'
                        }`}>
                          {submission.checker.name}
                          {submission.checker.status === 'approved' && (
                            <Check className="w-3 h-3 text-green-700" />
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Column 4: Data Owner */}
                    <div className="col-span-2">
                      <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Data Owner</div>
                      <div className="flex flex-wrap gap-1">
                        {submission.dataOwners.map((owner, index) => (
                          <span
                            key={index}
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm border ${
                              owner.status === 'approved'
                                ? 'bg-green-100 text-green-700 border-green-200'
                                : 'bg-gray-50 text-gray-700 border-gray-200'
                            }`}
                          >
                            {owner.name}
                            {owner.status === 'pending' ? (
                              <Clock className="w-3 h-3 text-gray-400" />
                            ) : (
                              <Check className="w-3 h-3 text-green-700" />
                            )}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Column 5: Metadata Specialist */}
                    <div className="col-span-2">
                      <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Metadata Specialist</div>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm border ${
                        submission.metadataSpecialist.status === 'approved'
                          ? 'bg-green-100 text-green-700 border-green-200'
                          : 'bg-gray-50 text-gray-700 border-gray-200'
                      }`}>
                        {submission.metadataSpecialist.name}
                        {submission.metadataSpecialist.status === 'pending' ? (
                          <Clock className="w-3 h-3 text-gray-400" />
                        ) : (
                          <Check className="w-3 h-3 text-green-700" />
                        )}
                      </span>
                    </div>

                    {/* Column 6: Dept. Head */}
                    <div className="col-span-2">
                      <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Dept. Head</div>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm border ${
                        submission.deptHead.status === 'approved'
                          ? 'bg-green-100 text-green-700 border-green-200'
                          : 'bg-gray-50 text-gray-700 border-gray-200'
                      }`}>
                        {submission.deptHead.name}
                        {submission.deptHead.status === 'pending' ? (
                          <Clock className="w-3 h-3 text-gray-400" />
                        ) : (
                          <Check className="w-3 h-3 text-green-700" />
                        )}
                      </span>
                    </div>

                    {/* Column 7: Action */}
                    <div className="col-span-1 flex justify-end">
                      <button
                        className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium border border-gray-200"
                        data-testid={`view-button-${submission.id}`}
                      >
                        View
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-gray-500">
                No submissions found
              </div>
            )}
          </div>
          )}

          {/* Incoming Approval Tab Content */}
          {activeTab === 'incoming' && (
            <div className="space-y-4">
              {filteredIncoming.length > 0 ? (
                filteredIncoming.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-gray-200 rounded-lg p-6 hover:border-[#A7D129] transition-all hover:shadow-sm"
                    data-testid={`incoming-card-${item.id}`}
                  >
                    <div className="grid grid-cols-12 gap-4 items-center">
                      {/* Column 1: ID and Date */}
                      <div className="col-span-2">
                        <div className="font-bold text-[#1A1A1A] mb-1">{item.id}</div>
                        <div className="text-xs text-gray-500">Submitted on {item.date}</div>
                      </div>

                      {/* Column 2: Status */}
                      <div className="col-span-3">
                        <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Status</div>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadgeClass(item.status)}`}>
                          {item.status}
                        </span>
                      </div>

                      {/* Column 3: Data Steward */}
                      <div className="col-span-3">
                        <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Data Steward</div>
                        <span className="text-sm text-[#1A1A1A]">{item.dataSteward}</span>
                      </div>

                      {/* Column 4: Division */}
                      <div className="col-span-3">
                        <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Division</div>
                        <span className="text-sm text-[#1A1A1A]">{item.division}</span>
                      </div>

                      {/* Column 5: Action */}
                      <div className="col-span-1 flex justify-end">
                        <button
                          className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium border border-gray-200"
                          data-testid={`view-button-${item.id}`}
                        >
                          View
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-500">
                  No incoming approvals found
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ApprovalManagement;
