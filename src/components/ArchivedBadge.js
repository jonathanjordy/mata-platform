import { Archive } from 'lucide-react';

/**
 * Marks a dataset or data element that a platform administrator archived (PRD AP-54). Gray, like an archived ticket's
 * status: the design system has no badge color for it yet.
 */
const ArchivedBadge = ({ testId }) => (
  <span className="badge gap-1.5 whitespace-nowrap bg-gray-50 border-gray-200 text-gray-600" data-testid={testId}>
    <Archive className="w-3.5 h-3.5" aria-hidden="true" />
    Archived
  </span>
);

export default ArchivedBadge;
