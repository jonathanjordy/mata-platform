import React from 'react';
import Layout from '../components/Layout';
import { ShoppingCart, TrendingUp, Star } from 'lucide-react';

const DataMarketplace = () => {
  return (
    <Layout>
      <div className="min-h-screen bg-white" data-testid="data-marketplace-page">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Data Marketplace</h1>
            <p className="text-gray-600">Discover and access premium data products</p>
          </div>

          {/* Placeholder Content */}
          <div className="bg-white border border-gray-100 rounded-lg p-12 text-center">
            <div className="max-w-md mx-auto space-y-6">
              <div className="flex justify-center gap-6">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                  <ShoppingCart className="w-8 h-8 text-gray-400" />
                </div>
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-8 h-8 text-gray-400" />
                </div>
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                  <Star className="w-8 h-8 text-gray-400" />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-[#1A1A1A] mb-2">Coming Soon</h2>
                <p className="text-gray-600">
                  The Data Marketplace will enable teams to discover, purchase, and access curated data products from across the organization.
                </p>
              </div>
              <div className="pt-4">
                <button className="px-6 py-3 bg-[#A7D129] text-[#1A1A1A] font-medium rounded-lg hover:bg-[#96BD24] transition-colors">
                  Notify Me
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DataMarketplace;