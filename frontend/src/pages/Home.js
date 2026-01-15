import React from 'react';
import Layout from '../components/Layout';
import TypewriterSearch from '../components/TypewriterSearch';
import { datasets, dataElements, getUniqueDataDomainsCount } from '../data/mockData';

const Home = () => {
  return (
    <Layout>
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-6" data-testid="home-page">
        <div className="max-w-3xl w-full text-center space-y-12 animate-fade-in">
          {/* Logo Placeholder */}
          <div className="flex justify-center" data-testid="logo-container">
            <div className="w-24 h-24 bg-[#A7D129] rounded-2xl flex items-center justify-center">
              <span className="text-4xl font-bold text-[#1A1A1A]">Γ</span>
            </div>
          </div>

          {/* Tagline */}
          <div className="space-y-4">
            <h1 className="text-5xl font-bold text-[#1A1A1A] tracking-tight" data-testid="home-tagline">
              Make your data discoverable, start searching.
            </h1>
            <p className="text-lg text-gray-600">
              Enterprise metadata management and data marketplace
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <TypewriterSearch size="large" />
          </div>

          {/* Quick Stats */}
          <div className="pt-8 grid grid-cols-3 gap-8 max-w-xl mx-auto">
            <div className="text-center" data-testid="stat-datasets">
              <div className="text-3xl font-bold text-[#1A1A1A]">{datasets.length}</div>
              <div className="text-sm text-gray-600 mt-1">Datasets</div>
            </div>
            <div className="text-center" data-testid="stat-elements">
              <div className="text-3xl font-bold text-[#1A1A1A]">{dataElements.length}</div>
              <div className="text-sm text-gray-600 mt-1">Data Elements</div>
            </div>
            <div className="text-center" data-testid="stat-sources">
              <div className="text-3xl font-bold text-[#1A1A1A]">{getUniqueDataDomainsCount()}</div>
              <div className="text-sm text-gray-600 mt-1">Data Domains</div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Home;