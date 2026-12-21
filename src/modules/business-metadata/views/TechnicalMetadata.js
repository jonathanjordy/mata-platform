import { NotSet } from '@/components/Field';

/**
 * The Technical Metadata card of a dataset's or a data element's page: free text on where the data is stored, until the
 * Data Catalog holds it (PRD 6.2). Laid out like Operational Metadata, but it keeps the line breaks people typed, since
 * it is often a list.
 */
const TechnicalMetadata = ({ value }) => (
  <div className="bg-white rounded-lg border border-gray-200 p-8" data-testid="technical-metadata">
    <h2 className="text-2xl font-semibold text-[#1A1A1A] mb-2">Technical Metadata</h2>
    <dl>
      <div className="min-w-0 pt-6" data-testid="technical-metadata-information">
        <dt className="text-base font-semibold text-[#1A1A1A]">Technical Metadata Information</dt>
        <dd className="mt-2 text-sm leading-relaxed text-gray-600 whitespace-pre-line break-words">{value || <NotSet />}</dd>
      </div>
    </dl>
  </div>
);

export default TechnicalMetadata;
