import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';

const Layout = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { name: 'Metadata Repository', path: '/repository' },
    { name: 'Data Marketplace', path: '/marketplace' },
    { name: 'Approval Management', path: '/approval-management' },
    { name: 'Admin Panel', path: '/admin' }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-white">
      {/* Header with Hamburger Menu */}
      <header className="fixed top-0 left-0 right-0 bg-[#1A1A1A] border-b border-gray-800 z-50">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <button
                  data-testid="hamburger-menu-button"
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                  aria-label="Open menu"
                >
                  <Menu className="w-6 h-6 text-white" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 bg-white p-0">
                <div className="flex flex-col h-full">
                  <div className="p-6 border-b border-gray-100">
                    <Link
                      to="/"
                      onClick={() => setIsOpen(false)}
                      data-testid="sidebar-logo-link"
                    >
                      <h2 className="text-2xl font-bold text-[#1A1A1A]">GAMMA</h2>
                    </Link>
                  </div>
                  <nav className="flex-1 p-6" data-testid="sidebar-navigation">
                    <ul className="space-y-2">
                      {navItems.map((item) => (
                        <li key={item.path}>
                          <Link
                            to={item.path}
                            onClick={() => setIsOpen(false)}
                            data-testid={`nav-link-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                            className={`block px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                              isActive(item.path)
                                ? 'bg-[#A7D129] text-[#1A1A1A]'
                                : 'text-gray-600 hover:bg-gray-50'
                            }`}
                          >
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
            <Link to="/" data-testid="header-logo-link">
              <h1 className="text-xl font-bold text-white">GAMMA</h1>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-16">
        {children}
      </main>
    </div>
  );
};

export default Layout;