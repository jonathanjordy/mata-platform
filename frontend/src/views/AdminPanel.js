import React, { useState } from 'react';
import Layout from '../components/Layout';
import { Shield, User, Settings, ChevronRight } from 'lucide-react';

const AdminPanel = () => {
  const [activeSection, setActiveSection] = useState('rbac');

  const sections = [
    {
      id: 'rbac',
      name: 'RBAC Control',
      icon: Shield,
      description: 'Manage roles, permissions, and access control policies'
    },
    {
      id: 'account',
      name: 'Account Control',
      icon: Settings,
      description: 'Configure account settings and preferences'
    },
    {
      id: 'profile',
      name: 'User Profile',
      icon: User,
      description: 'View and edit user profile information'
    }
  ];

  const ActiveSection = sections.find(s => s.id === activeSection);

  return (
    <Layout>
      <div className="min-h-screen bg-white" data-testid="admin-panel-page">
        <div className="flex h-[calc(100vh-64px)]">
          {/* Sidebar */}
          <div className="w-80 border-r border-gray-100 bg-gray-50 p-6" data-testid="admin-sidebar">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[#1A1A1A]">Admin Panel</h2>
              <p className="text-sm text-gray-600 mt-1">System configuration</p>
            </div>
            <nav className="space-y-2">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    data-testid={`admin-nav-${section.id}`}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all ${
                      activeSection === section.id
                        ? 'bg-white text-[#1A1A1A] shadow-sm'
                        : 'text-gray-600 hover:bg-white/50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="flex-1 font-medium">{section.name}</span>
                    {activeSection === section.id && (
                      <ChevronRight className="w-4 h-4 text-[#5A7416]" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-auto">
            <div className="max-w-4xl mx-auto px-8 py-8" data-testid="admin-content">
              {ActiveSection && (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">
                      {ActiveSection.name}
                    </h1>
                    <p className="text-gray-600">{ActiveSection.description}</p>
                  </div>

                  {/* Placeholder Content */}
                  <div className="bg-white border border-gray-100 rounded-lg p-8">
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ActiveSection.icon className="w-8 h-8 text-gray-500" />
                      </div>
                      <h3 className="text-lg font-semibold text-[#1A1A1A] mb-2">
                        Configuration Placeholder
                      </h3>
                      <p className="text-gray-600 max-w-md mx-auto">
                        This section is under development. Configuration options for {ActiveSection.name.toLowerCase()} will be available here.
                      </p>
                    </div>
                  </div>

                  {/* Sample Settings Cards */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-white border border-gray-100 rounded-lg p-6">
                      <h4 className="font-semibold text-[#1A1A1A] mb-2">Quick Actions</h4>
                      <p className="text-sm text-gray-600 mb-4">Common administrative tasks</p>
                      <div className="space-y-2">
                        <button className="w-full px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                          Create New
                        </button>
                        <button className="w-full px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                          Import Data
                        </button>
                      </div>
                    </div>

                    <div className="bg-white border border-gray-100 rounded-lg p-6">
                      <h4 className="font-semibold text-[#1A1A1A] mb-2">Recent Activity</h4>
                      <p className="text-sm text-gray-600 mb-4">Latest system changes</p>
                      <div className="space-y-3">
                        <div className="text-sm">
                          <div className="text-gray-600">No recent activity</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminPanel;