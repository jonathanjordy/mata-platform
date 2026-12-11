import React from 'react';
import Layout from '../components/Layout';
import { Settings, Clock, Database } from 'lucide-react';

const CatalogManagement = () => {
  return (
    <Layout>
      <div className="min-h-screen bg-white" data-testid="catalog-management-page">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Catalog Management</h1>
            <p className="text-gray-600">Configure data source connections and scanning schedules</p>
          </div>

          <div className="bg-white border border-gray-100 rounded-lg p-12 text-center">
            <div className="max-w-md mx-auto space-y-6">
              <div className="flex justify-center gap-6">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                  <Database className="w-8 h-8 text-gray-500" />
                </div>
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                  <Settings className="w-8 h-8 text-gray-500" />
                </div>
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                  <Clock className="w-8 h-8 text-gray-500" />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-[#1A1A1A] mb-2">Coming Soon</h2>
                <p className="text-gray-600">
                  Set up database connections, schedule automated metadata scans, and manage ingestion pipelines.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CatalogManagement;
