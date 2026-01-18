import React from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { ArrowLeft, Sparkles } from 'lucide-react';

const DataElementDetail = () => {
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="min-h-screen bg-white" data-testid="data-element-detail-page">
        <div className="max-w-4xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => navigate('/repository?tab=elements')}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-[#1A1A1A] transition-colors"
              data-testid="back-button"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Metadata Repository
            </button>
          </div>

          {/* Coming Soon Content */}
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
              <Sparkles className="w-12 h-12 text-gray-400" />
            </div>
            
            <h1 className="text-4xl font-bold text-[#1A1A1A] mb-4">
              Data Element Details Coming Soon
            </h1>
            
            <p className="text-lg text-gray-600 max-w-2xl mb-8">
              We're building a comprehensive detail view for data elements with schema information, 
              lineage tracking, usage statistics, and quality metrics. Stay tuned!
            </p>

            <div className="flex gap-4">
              <button
                onClick={() => navigate('/repository?tab=elements')}
                className="px-6 py-3 bg-[#A7D129] text-[#1A1A1A] font-medium rounded-lg hover:bg-[#96BD24] transition-colors"
                data-testid="back-to-repository-button"
              >
                Back to Repository
              </button>
              <button
                onClick={() => navigate('/')}
                className="px-6 py-3 border border-gray-200 text-gray-600 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                data-testid="back-to-home-button"
              >
                Go to Home
              </button>
            </div>

            {/* Feature Preview */}
            <div className="mt-16 w-full">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                Coming Features
              </h3>
              <div className="grid grid-cols-3 gap-6">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="font-semibold text-[#1A1A1A] mb-2">Schema Details</h4>
                  <p className="text-sm text-gray-600">Data types, constraints, and relationships</p>
                </div>
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="font-semibold text-[#1A1A1A] mb-2">Data Lineage</h4>
                  <p className="text-sm text-gray-600">Upstream and downstream dependencies</p>
                </div>
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="font-semibold text-[#1A1A1A] mb-2">Usage Analytics</h4>
                  <p className="text-sm text-gray-600">Access patterns and query statistics</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DataElementDetail;
