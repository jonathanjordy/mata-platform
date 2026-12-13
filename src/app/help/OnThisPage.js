'use client';

import { useEffect, useState } from 'react';

/** The sections of the open topic, beside it on wide screens, with the one being read marked. */
const OnThisPage = ({ sections }) => {
  const [activeId, setActiveId] = useState(sections[0]?.id);

  useEffect(() => {
    const headings = sections.map(({ id }) => document.getElementById(id)).filter(Boolean);

    // The section being read is the last one whose heading has passed the top fifth of the screen, below the
    // header. At the bottom of the page it is the last section, however short. A topic has a handful of
    // sections, so checking on every scroll costs nothing.
    const update = () => {
      const line = 64 + window.innerHeight * 0.2;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const passed = headings.filter((heading) => heading.getBoundingClientRect().top <= line);
      setActiveId((atBottom ? headings.at(-1) : (passed.at(-1) ?? headings[0]))?.id);
    };

    const first = setTimeout(update); // Also covers a page opened at one of its sections
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      clearTimeout(first);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [sections]);

  return (
    <nav aria-label="On this page" className="hidden xl:block w-56 shrink-0" data-testid="help-on-this-page">
      <div className="sticky top-28">
        <p className="text-xs font-semibold text-gray-500">On this page</p>
        <ul className="mt-3 border-l border-gray-200">
          {sections.map(({ id, title }) => {
            const active = id === activeId;
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={() => setActiveId(id)}
                  aria-current={active ? 'location' : undefined}
                  className={`block -ml-px py-1.5 pl-4 border-l-2 text-sm transition-colors ${
                    active
                      ? 'border-[#A7D129] font-semibold text-[#1A1A1A]'
                      : 'border-transparent text-gray-600 hover:text-[#1A1A1A] hover:border-gray-300'
                  }`}
                  data-testid={`on-this-page-${id}`}
                >
                  {title}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
};

export default OnThisPage;
