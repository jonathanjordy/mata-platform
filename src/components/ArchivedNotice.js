import { Archive } from 'lucide-react';

/**
 * The banner on the page of an archived dataset or data element (PRD AP-54): when and by whom it was archived, and what
 * that means. `archive` is { date, by }; `noun` is "dataset" or "data element".
 */
const ArchivedNotice = ({ archive, noun }) => (
  <div className="flex items-start gap-3 mb-6 p-4 bg-white border border-gray-200 rounded-lg text-sm leading-relaxed text-gray-700" role="status" data-testid="archived-notice">
    <Archive className="w-5 h-5 shrink-0 text-gray-500" aria-hidden="true" />
    <p className="min-w-0">
      <span className="font-medium text-[#1A1A1A]">
        This {noun} was archived
        {archive.date && ` on ${archive.date}`}
        {archive.by && ` by ${archive.by}`}.
      </span>{' '}
      It isn&apos;t in the Metadata Repository, Search or any form, and it can&apos;t be edited. A platform administrator can
      unarchive it in the Admin Panel.
    </p>
  </div>
);

export default ArchivedNotice;
