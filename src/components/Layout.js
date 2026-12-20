'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Compass, Shield, Settings, CircleHelp, ArrowUpRight } from 'lucide-react';
import { GuardedLink, NavigationGuardProvider } from '@/components/NavigationGuard';
import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet';

const navGroups = [
  {
    label: 'Discover',
    icon: Compass,
    items: [
      { name: 'Metadata Repository', path: '/repository' },
      { name: 'Data Catalog', path: '/catalog' },
      { name: 'Data Marketplace', path: '/marketplace' }
    ]
  },
  {
    label: 'Govern',
    icon: Shield,
    items: [
      { name: 'Approval Management', path: '/approval-management' }
    ]
  },
  {
    label: 'Configure',
    icon: Settings,
    items: [
      { name: 'Catalog Management', path: '/catalog-management' },
      { name: 'Admin Panel', path: '/admin' }
    ]
  }
];

/** The header and navigation around every page. `headerExtra` sits at the right end of the header. */
const Layout = ({ headerExtra, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (path) => pathname === path || pathname.startsWith(path + '/');

  // Help has its own header and topic list (src/app/help), and opens in a tab of its own. Login has neither.
  if (isActive('/help') || isActive('/login')) return children;

  return (
    <NavigationGuardProvider>
      <div className="min-h-screen bg-white">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 bg-[#1A1A1A] border-b border-gray-800 z-50">
          <div className="px-6 py-4 flex items-center justify-between gap-4">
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
                <SheetContent side="left" aria-describedby={undefined} className="w-80 bg-[#FAFAFA] p-0 border-r border-gray-200 [&>button:first-child]:hidden">
                  <SheetTitle className="sr-only">Navigation menu</SheetTitle>
                  <div className="flex flex-col h-full">
                    {/* Sidebar Header */}
                    <div className="p-6 bg-[#1A1A1A] flex items-start justify-between">
                      <GuardedLink
                        href="/"
                        onClick={() => setIsOpen(false)}
                        data-testid="sidebar-logo-link"
                      >
                        <h2 className="text-2xl font-bold text-white tracking-tight">Mata</h2>
                        <p className="text-xs text-gray-400 mt-1">Metadata Management Platform</p>
                      </GuardedLink>
                      <SheetClose asChild>
                        <button
                          className="p-1 text-gray-400 hover:text-white transition-colors"
                          data-testid="sidebar-close-button"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </SheetClose>
                    </div>

                    {/* Navigation Groups */}
                    <nav className="flex-1 py-4 overflow-y-auto" data-testid="sidebar-navigation">
                      {navGroups.map((group, gi) => {
                        const GroupIcon = group.icon;
                        return (
                          <div key={group.label} className={gi > 0 ? 'mt-2' : ''}>
                            <div className="flex items-center gap-2 px-6 py-2">
                              <GroupIcon className="w-3.5 h-3.5 text-gray-500" />
                              <span className="text-xs font-semibold text-gray-500">
                                {group.label}
                              </span>
                            </div>
                            <ul className="px-3">
                              {group.items.map((item) => (
                                <li key={item.path}>
                                  <GuardedLink
                                    href={item.path}
                                    onClick={() => setIsOpen(false)}
                                    data-testid={`nav-link-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                                    className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                                      isActive(item.path)
                                        ? 'bg-[#A7D129] text-[#1A1A1A] shadow-sm'
                                        : 'text-gray-600 hover:bg-white hover:text-[#1A1A1A] hover:shadow-sm'
                                    }`}
                                  >
                                    {item.name}
                                  </GuardedLink>
                                </li>
                              ))}
                            </ul>
                            {gi < navGroups.length - 1 && (
                              <div className="mx-6 mt-3 border-b border-gray-200" />
                            )}
                          </div>
                        );
                      })}
                    </nav>

                    {/* Sidebar Footer */}
                    <div className="border-t border-gray-200 bg-white">
                      <div className="p-3">
                        <Link
                          href="/help"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setIsOpen(false)}
                          data-testid="nav-link-help"
                          className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-[#1A1A1A] transition-colors"
                        >
                          <CircleHelp className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span className="flex-1">Help</span>
                          <ArrowUpRight className="w-4 h-4 text-gray-500" aria-hidden="true" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </Link>
                      </div>
                      <div className="px-7 py-3 border-t border-gray-200 text-xs text-gray-500">Mata v1.0</div>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
              <GuardedLink href="/" data-testid="header-logo-link">
                <h1 className="text-xl font-bold text-white">Mata</h1>
              </GuardedLink>
            </div>
            {headerExtra}
          </div>
        </header>

        {/* Main Content */}
        <main className="pt-16">
          {children}
        </main>
      </div>
    </NavigationGuardProvider>
  );
};

export default Layout;
