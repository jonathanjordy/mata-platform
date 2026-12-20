import { Construction } from 'lucide-react';

/**
 * Marks a page that is still a mock-up on sample data, such as the Data Catalog and the Data Marketplace, next to its
 * title, so it stays visible after the mock-up pop-up is closed. Gray, like the Archived badge: the design system has
 * no badge color for it yet.
 */
const UnderDevelopmentBadge = ({ testId }) => (
  <span className="badge gap-1.5 whitespace-nowrap bg-gray-50 border-gray-200 text-gray-600" data-testid={testId}>
    <Construction className="w-3.5 h-3.5" aria-hidden="true" />
    Under development
  </span>
);

export default UnderDevelopmentBadge;
