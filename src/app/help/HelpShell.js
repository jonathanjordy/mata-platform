'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowUpRight, Menu, Search, X } from 'lucide-react';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { TOPIC_GROUPS, topicHref } from './topics';

const matches = (topic, query) =>
  [topic.title, topic.summary, ...topic.keywords].join(' ').toLowerCase().includes(query);

/** The search box and the topics under it, in their groups. `onNavigate` runs when a topic is opened. */
const TopicNav = ({ idPrefix, onNavigate }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const groups = TOPIC_GROUPS.map((group) => ({
    ...group,
    topics: search ? group.topics.filter((topic) => matches(topic, search)) : group.topics,
  })).filter((group) => group.topics.length > 0);

  // Enter opens the first topic that matches.
  const openFirst = (event) => {
    event.preventDefault();
    const first = groups[0]?.topics[0];
    if (!first) return;
    router.push(topicHref(first.slug));
    setQuery('');
    onNavigate?.();
  };

  return (
    <>
      <form role="search" onSubmit={openFirst} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search help"
          aria-label="Search help topics"
          className="w-full h-12 pl-12 pr-4 bg-white border border-gray-200 rounded-lg text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent transition-colors"
          data-testid={`${idPrefix}-search`}
        />
      </form>

      <nav className="mt-6 space-y-6" aria-label="Help topics">
        {groups.map((group) => (
          <div key={group.name}>
            <p className="mb-2 text-xs font-semibold text-gray-500">{group.name}</p>
            {/* A thin rail down the side, marked where the open topic is, as in "On this page". Quieter than
                GAMMA's own menu, which fills the active item with lime. */}
            <ul className="border-l border-gray-200">
              {group.topics.map((topic) => {
                const href = topicHref(topic.slug);
                const active = pathname === href;
                const Icon = topic.icon;
                return (
                  <li key={topic.slug}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={`-ml-px flex items-center gap-3 min-h-10 py-2 pl-4 pr-2 border-l-2 text-sm transition-colors ${
                        active
                          ? 'border-[#A7D129] font-semibold text-[#1A1A1A]'
                          : 'border-transparent font-medium text-gray-600 hover:border-gray-300 hover:text-[#1A1A1A]'
                      }`}
                      data-testid={`${idPrefix}-link-${topic.slug}`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#1A1A1A]' : 'text-gray-500'}`} aria-hidden="true" />
                      {topic.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {groups.length === 0 && (
          <p className="text-sm text-gray-500" data-testid={`${idPrefix}-no-results`}>
            No topics match “{query.trim()}”.
          </p>
        )}
      </nav>
    </>
  );
};

/**
 * The frame of the Help pages: their own header, and the topics on the left. Help opens in a tab of its own, so it
 * leaves out GAMMA's menu; Open GAMMA goes back to the platform.
 */
const HelpShell = ({ children }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white" data-testid="help-page">
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#1A1A1A] border-b border-gray-800">
        <div className="h-16 px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-gray-800 transition-colors"
                  aria-label="Open help topics"
                  data-testid="help-menu-button"
                >
                  <Menu className="w-6 h-6 text-white" />
                </button>
              </SheetTrigger>
              <SheetContent
                side="left"
                aria-describedby={undefined}
                className="w-80 p-0 bg-gray-50 border-r border-gray-200 overflow-y-auto [&>button:first-child]:hidden"
              >
                <div className="flex items-center justify-between px-6 h-16 bg-[#1A1A1A]">
                  <SheetTitle className="text-xl font-bold text-white">Help topics</SheetTitle>
                  <SheetClose asChild>
                    <button
                      type="button"
                      className="p-1 text-gray-400 hover:text-white transition-colors"
                      aria-label="Close help topics"
                      data-testid="help-menu-close"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </SheetClose>
                </div>
                <div className="p-6">
                  <TopicNav idPrefix="help-sheet" onNavigate={() => setMenuOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>

            <Link href={topicHref(TOPIC_GROUPS[0].topics[0].slug)} className="flex items-baseline gap-3" data-testid="help-logo-link">
              <span className="text-xl font-bold text-white">GAMMA</span>
              <span className="text-base font-medium text-gray-400">Help</span>
            </Link>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 h-10 px-3 rounded-lg text-sm font-medium text-white hover:bg-gray-800 transition-colors"
            data-testid="help-open-gamma"
          >
            Open GAMMA
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <div className="pt-16 lg:flex">
        <aside
          className="hidden lg:block lg:w-72 lg:shrink-0 lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] lg:overflow-y-auto p-6 bg-gray-50 border-r border-gray-200"
          data-testid="help-sidebar"
        >
          <TopicNav idPrefix="help-nav" />
        </aside>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
};

export default HelpShell;
