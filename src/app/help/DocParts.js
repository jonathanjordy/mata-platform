import Link from 'next/link';
import { Check, Hash, Info, Lightbulb, TriangleAlert } from 'lucide-react';

// The building blocks of a Help topic. Server components, so the text costs the browser nothing.

/** A section of a topic. Its `id` is the anchor the "On this page" list links to. */
export const Section = ({ id, title, children }) => (
  <section aria-labelledby={id} className="mt-14 first:mt-10">
    <h2 id={id} className="group flex items-center gap-2 scroll-mt-24 text-2xl font-semibold text-[#1A1A1A]">
      {title}
      <a
        href={`#${id}`}
        className="p-1 rounded text-gray-500 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
        aria-label={`Link to ${title}`}
        data-testid={`help-anchor-${id}`}
      >
        <Hash className="w-5 h-5" aria-hidden="true" />
      </a>
    </h2>
    <div className="mt-4 space-y-5">{children}</div>
  </section>
);

export const SubHeading = ({ children }) => <h3 className="pt-3 text-lg font-semibold text-[#1A1A1A]">{children}</h3>;

export const P = ({ children }) => <p className="text-base leading-relaxed text-gray-700">{children}</p>;

export const List = ({ children }) => (
  <ul className="list-disc pl-6 space-y-2 text-base leading-relaxed text-gray-700 marker:text-gray-500">{children}</ul>
);

/** Numbered steps, each with its number in a circle. */
export const Steps = ({ children }) => <ol className="space-y-4">{children}</ol>;

export const Step = ({ number, title, children }) => (
  <li className="flex gap-4">
    <span
      className="flex items-center justify-center w-8 h-8 shrink-0 rounded-full border border-gray-300 bg-white text-sm font-semibold text-[#1A1A1A]"
      aria-hidden="true"
    >
      {number}
    </span>
    <div className="pt-1 text-base leading-relaxed text-gray-700">
      {title && <p className="font-semibold text-[#1A1A1A]">{title}</p>}
      {children}
    </div>
  </li>
);

/** A label as it reads on screen, such as a button or a page name. */
export const Ui = ({ children }) => <strong className="font-semibold text-[#1A1A1A]">{children}</strong>;

export const Code = ({ children }) => (
  <code className="px-1.5 py-0.5 rounded bg-gray-50 border border-gray-200 text-[0.875em] text-[#1A1A1A] whitespace-nowrap">
    {children}
  </code>
);

/** A link to another Help topic, or a part of one. */
export const DocLink = ({ href, children }) => (
  <Link
    href={href}
    className="font-medium text-[#1A1A1A] underline decoration-[#A7D129] decoration-2 underline-offset-4 hover:decoration-[#96BD24] transition-colors"
  >
    {children}
  </Link>
);

const CALLOUTS = {
  note: { icon: Info, iconClass: 'text-gray-500' },
  tip: { icon: Lightbulb, iconClass: 'text-[#5A7416]' },
  important: { icon: TriangleAlert, iconClass: 'text-[#1A1A1A]' },
};

/** A short aside: a note, a tip, or something important to know. */
export const Callout = ({ tone = 'note', title, children }) => {
  const { icon: Icon, iconClass } = CALLOUTS[tone];
  return (
    <aside className="flex gap-4 p-5 rounded-lg border border-gray-200 bg-gray-50">
      <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${iconClass}`} aria-hidden="true" />
      <div className="text-sm leading-relaxed text-gray-700 space-y-2">
        {title && <p className="font-semibold text-[#1A1A1A]">{title}</p>}
        {children}
      </div>
    </aside>
  );
};

/** A table. The first cell of each row names the row. */
export const Table = ({ caption, columns, rows }) => (
  <div className="overflow-x-auto rounded-lg border border-gray-200">
    <table className="w-full text-left text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead className="bg-gray-50">
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col" className="px-4 py-3 text-xs font-semibold text-gray-500 whitespace-nowrap">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200">
        {rows.map(([first, ...rest], index) => (
          <tr key={index} className="align-top">
            <th scope="row" className="px-4 py-3 font-semibold text-[#1A1A1A] min-w-28 sm:min-w-36">
              {first}
            </th>
            {rest.map((cell, cellIndex) => (
              <td key={cellIndex} className="px-4 py-3 leading-relaxed text-gray-700">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** A yes in a table of who can do what; `null` shows a dash. */
export const Yes = () => (
  <>
    <Check className="w-5 h-5 text-[#5A7416]" aria-hidden="true" />
    <span className="sr-only">Yes</span>
  </>
);

export const No = () => (
  <>
    <span className="text-gray-500" aria-hidden="true">
      —
    </span>
    <span className="sr-only">No</span>
  </>
);

/** Cards in a grid, for things that sit side by side, such as the three parts of GAMMA. */
export const CardGrid = ({ children }) => <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{children}</div>;

export const InfoCard = ({ icon: Icon, title, children }) => (
  <div className="p-6 rounded-lg border border-gray-200 bg-white">
    {Icon && <Icon className="w-5 h-5 text-gray-500" aria-hidden="true" />}
    <p className={`${Icon ? 'mt-4' : ''} text-base font-semibold text-[#1A1A1A]`}>{title}</p>
    <div className="mt-2 text-sm leading-relaxed text-gray-600">{children}</div>
  </div>
);

/** A card that opens another topic. */
export const TopicCard = ({ href, icon: Icon, title, children, testId }) => (
  <Link
    href={href}
    className="block p-6 rounded-lg border border-gray-200 bg-white hover:border-[#A7D129] transition-colors duration-200"
    data-testid={testId}
  >
    {Icon && <Icon className="w-5 h-5 text-gray-500" aria-hidden="true" />}
    <p className={`${Icon ? 'mt-4' : ''} text-base font-semibold text-[#1A1A1A]`}>{title}</p>
    <p className="mt-2 text-sm leading-relaxed text-gray-600">{children}</p>
  </Link>
);

export const ConfidentialityBadge = ({ level }) => <span className={`badge badge-c${level.slice(-1)}`}>{level}</span>;
