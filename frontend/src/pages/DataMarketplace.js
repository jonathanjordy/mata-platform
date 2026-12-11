import React, { useState, useMemo } from 'react';
import Layout from '../components/Layout';
import { Search, Filter, ArrowUpDown, ShoppingCart, Eye, ChevronDown, Plus, Check } from 'lucide-react';

const marketplaceData = [
  {
    id: 'mp-001',
    title: 'Monthly Loan Performance',
    type: 'Table',
    description: 'Comprehensive monthly snapshot of loan portfolio performance including delinquency rates, prepayment speeds, default probabilities, and recovery metrics across all lending products.',
    owner: 'Risk Dept',
    confidentiality: 'C3-Confidential',
    requests: 150
  },
  {
    id: 'mp-002',
    title: 'Nasabah High Net Worth',
    type: 'Report',
    description: 'Profiling data for high-net-worth individual customers including asset allocation, investment preferences, relationship tenure, and wallet share analysis.',
    owner: 'Wealth Mgmt',
    confidentiality: 'C4-Restricted',
    requests: 89
  },
  {
    id: 'mp-003',
    title: 'Branch Transaction Logs',
    type: 'Table',
    description: 'Detailed transactional records from all branch offices covering teller operations, cash movements, foreign exchange, and over-the-counter services.',
    owner: 'Operations',
    confidentiality: 'C2-Internal',
    requests: 312
  },
  {
    id: 'mp-004',
    title: 'Credit Scoring Model Input',
    type: 'Dataset',
    description: 'Feature-engineered dataset used as input for the bank\'s credit scoring models. Includes demographic, behavioral, and bureau data variables.',
    owner: 'Risk Dept',
    confidentiality: 'C3-Confidential',
    requests: 204
  },
  {
    id: 'mp-005',
    title: 'Daily Treasury Report',
    type: 'Report',
    description: 'End-of-day treasury position report covering liquidity ratios, interest rate exposure, bond portfolio valuation, and interbank lending positions.',
    owner: 'Treasury',
    confidentiality: 'C3-Confidential',
    requests: 67
  },
  {
    id: 'mp-006',
    title: 'KYC Compliance Dataset',
    type: 'Dataset',
    description: 'Customer due diligence records including identity verification status, risk classification, PEP screening results, and sanctions list matching outcomes.',
    owner: 'Compliance',
    confidentiality: 'C4-Restricted',
    requests: 128
  },
  {
    id: 'mp-007',
    title: 'Digital Channel Analytics',
    type: 'Table',
    description: 'Aggregated user behavior data from mobile banking and internet banking platforms including session metrics, feature adoption, and conversion funnels.',
    owner: 'Digital Banking',
    confidentiality: 'C2-Internal',
    requests: 275
  },
  {
    id: 'mp-008',
    title: 'Trade Finance Portfolio',
    type: 'Report',
    description: 'Letters of credit, bank guarantees, and documentary collection records with counterparty exposure, tenor analysis, and country risk breakdowns.',
    owner: 'Trade Finance',
    confidentiality: 'C3-Confidential',
    requests: 43
  },
  {
    id: 'mp-009',
    title: 'Fraud Detection Signals',
    type: 'Dataset',
    description: 'Real-time and batch fraud indicator signals derived from transaction monitoring systems, device fingerprinting, and behavioral anomaly detection engines.',
    owner: 'Fraud Ops',
    confidentiality: 'C4-Restricted',
    requests: 186
  },
  {
    id: 'mp-010',
    title: 'Interbank Settlement Ledger',
    type: 'Table',
    description: 'Daily settlement records for interbank transfers including RTGS, SKN, and BI-FAST payment rails with reconciliation status and exception flags.',
    owner: 'Payment Ops',
    confidentiality: 'C3-Confidential',
    requests: 94
  },
  {
    id: 'mp-011',
    title: 'Customer Churn Prediction',
    type: 'Dataset',
    description: 'Machine learning feature set for predicting customer attrition across savings, current account, and time deposit products with 90-day lookahead windows.',
    owner: 'Data Science',
    confidentiality: 'C2-Internal',
    requests: 221
  },
  {
    id: 'mp-012',
    title: 'Regulatory Capital Report',
    type: 'Report',
    description: 'Basel III/IV regulatory capital adequacy reports covering CET1 ratios, risk-weighted assets, leverage ratios, and liquidity coverage metrics submitted to OJK.',
    owner: 'Finance',
    confidentiality: 'C4-Restricted',
    requests: 57
  },
  {
    id: 'mp-013',
    title: 'ATM Network Telemetry',
    type: 'Table',
    description: 'Operational telemetry from the entire ATM fleet including uptime metrics, cash levels, transaction volumes, error codes, and maintenance schedules.',
    owner: 'Channel Ops',
    confidentiality: 'C2-Internal',
    requests: 163
  },
  {
    id: 'mp-014',
    title: 'Mortgage Portfolio Analytics',
    type: 'Report',
    description: 'Detailed analytics on the mortgage book including LTV distributions, prepayment curves, geographic concentration risk, and collateral valuation trends.',
    owner: 'Consumer Lending',
    confidentiality: 'C3-Confidential',
    requests: 112
  }
];

const getTypeBadgeClass = (type) => {
  switch (type) {
    case 'Table': return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Report': return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'Dataset': return 'bg-teal-50 text-teal-700 border-teal-200';
    default: return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

const getConfidentialityDot = (level) => {
  switch (level) {
    case 'C2-Internal': return 'bg-yellow-400';
    case 'C3-Confidential': return 'bg-orange-400';
    case 'C4-Restricted': return 'bg-red-500';
    default: return 'bg-gray-400';
  }
};

const DataMarketplace = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popularity');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [cart, setCart] = useState([]);

  const [showCart, setShowCart] = useState(false);

  const toggleCart = (id) => {
    setCart(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const filteredData = useMemo(() => {
    let items = marketplaceData.filter(item =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (sortBy === 'popularity') items.sort((a, b) => b.requests - a.requests);
    else if (sortBy === 'newest') items.sort((a, b) => b.id.localeCompare(a.id));
    else if (sortBy === 'name') items.sort((a, b) => a.title.localeCompare(b.title));

    return items;
  }, [searchQuery, sortBy]);

  const sortOptions = [
    { value: 'popularity', label: 'Popularity' },
    { value: 'newest', label: 'Newest' },
    { value: 'name', label: 'Name A-Z' }
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50/50" data-testid="data-marketplace-page">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header Row */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Data Marketplace</h1>
              <p className="text-gray-500">Discover and request datasets from across the organization</p>
            </div>
            <div className="relative">
              <button
                onClick={() => setShowCart(!showCart)}
                className="relative p-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                data-testid="cart-button"
              >
                <ShoppingCart className="w-5 h-5 text-[#1A1A1A]" />
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-[#A7D129] text-[#1A1A1A] text-xs font-bold rounded-full flex items-center justify-center" data-testid="cart-badge">
                    {cart.length}
                  </span>
                )}
              </button>
              {showCart && (
                <div className="absolute right-0 top-14 w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-20" data-testid="cart-popup">
                  <div className="p-4 border-b border-gray-100">
                    <h4 className="text-sm font-semibold text-[#1A1A1A]">Your Cart ({cart.length})</h4>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {cart.length === 0 ? (
                      <div className="p-6 text-center text-sm text-gray-500">Your cart is empty</div>
                    ) : (
                      cart.map(id => {
                        const item = marketplaceData.find(d => d.id === id);
                        return (
                          <div key={id} className="flex items-center justify-between px-4 py-3 border-b border-gray-50 last:border-0">
                            <div className="min-w-0 flex-1 mr-3">
                              <p className="text-sm font-medium text-[#1A1A1A] truncate">{item.title}</p>
                              <p className="text-xs text-gray-500">{item.owner}</p>
                            </div>
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleCart(id); }}
                              className="text-xs text-red-500 hover:text-red-700 font-medium shrink-0"
                              data-testid={`remove-cart-${id}`}
                            >
                              Remove
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                  {cart.length > 0 && (
                    <div className="p-4 border-t border-gray-100">
                      <button
                        className="w-full py-2.5 bg-[#A7D129] text-[#1A1A1A] rounded-lg text-sm font-semibold hover:bg-[#96BD24] transition-colors"
                        data-testid="proceed-request-button"
                      >
                        Proceed with Data Request
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search datasets, owners, descriptions..."
                className="w-full h-12 pl-10 pr-4 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent text-sm"
                data-testid="marketplace-search-input"
              />
            </div>
            <button
              className="flex items-center gap-2 px-4 h-12 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-600"
              data-testid="marketplace-filter-button"
            >
              <Filter className="w-4 h-4" />
              Filter
            </button>
            <div className="relative">
              <button
                onClick={() => setShowSortMenu(!showSortMenu)}
                className="flex items-center gap-2 px-4 h-12 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-600"
                data-testid="marketplace-sort-button"
              >
                <ArrowUpDown className="w-4 h-4" />
                Sort By: {sortOptions.find(o => o.value === sortBy)?.label}
                <ChevronDown className="w-3 h-3" />
              </button>
              {showSortMenu && (
                <div className="absolute right-0 top-14 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[160px]">
                  {sortOptions.map(option => (
                    <button
                      key={option.value}
                      onClick={() => { setSortBy(option.value); setShowSortMenu(false); }}
                      className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${
                        sortBy === option.value ? 'text-[#1A1A1A] font-semibold bg-[#A7D129]/15' : 'text-gray-700'
                      }`}
                      data-testid={`sort-option-${option.value}`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Card Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredData.map((item) => {
              const inCart = cart.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl border border-gray-200 hover:border-[#A7D129] transition-all hover:shadow-md flex flex-col"
                  data-testid={`marketplace-card-${item.id}`}
                >
                  <div className="p-6 flex flex-col flex-1">
                    {/* Header */}
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-[#1A1A1A] mb-2">{item.title}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getTypeBadgeClass(item.type)}`}>
                        {item.type}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-500 leading-relaxed mb-5 line-clamp-3 flex-1">
                      {item.description}
                    </p>

                    {/* Meta Row */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="inline-flex items-center px-2.5 py-1 bg-gray-100 rounded-md text-xs font-medium text-gray-700">
                        {item.owner}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                        <span className={`w-2 h-2 rounded-full ${getConfidentialityDot(item.confidentiality)}`}></span>
                        {item.confidentiality}
                      </span>
                    </div>

                    {/* Traffic */}
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-5">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{item.requests} requests this month</span>
                    </div>

                    {/* Action Footer */}
                    <div className="flex gap-3">
                      <button
                        onClick={() => toggleCart(item.id)}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                          inCart
                            ? 'bg-[#1A1A1A] text-white'
                            : 'bg-[#A7D129] text-[#1A1A1A] hover:bg-[#96BD24]'
                        }`}
                        data-testid={`add-to-cart-${item.id}`}
                      >
                        {inCart ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        {inCart ? 'In Cart' : 'Add to Cart'}
                      </button>
                      <button
                        className="flex-1 px-4 py-2.5 border border-gray-300 text-[#1A1A1A] rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                        data-testid={`view-details-${item.id}`}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredData.length === 0 && (
            <div className="text-center py-16 text-gray-500">
              No datasets found matching your search.
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default DataMarketplace;
