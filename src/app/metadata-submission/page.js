import { getDataElementsForForm, getDivisions } from '@/modules/business-metadata';
import MetadataSubmission from '@/modules/business-metadata/views/MetadataSubmission';

export const metadata = { title: 'Add Metadata' };

export default async function MetadataSubmissionPage() {
  return <MetadataSubmission existingElements={await getDataElementsForForm()} divisions={await getDivisions()} />;
}
