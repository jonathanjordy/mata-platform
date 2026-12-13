import { canSubmitMetadata, getFormOptions } from '@/modules/admin';
import { getDataElementsForForm, getDivisions } from '@/modules/business-metadata';
import EditUnavailable from '@/modules/business-metadata/views/EditUnavailable';
import MetadataSubmission from '@/modules/business-metadata/views/MetadataSubmission';
import { getCurrentUser } from '@/lib/currentUser';
import { submitMetadataForm } from './actions';

export const metadata = { title: 'Add Metadata' };

export default async function MetadataSubmissionPage() {
  // PRD 4.1: only data stewards, data owners and metadata specialists add metadata.
  if (!(await canSubmitMetadata(await getCurrentUser()))) {
    return <EditUnavailable reason="submit" name="Metadata Repository" backHref="/repository" />;
  }

  return (
    <MetadataSubmission
      existingElements={await getDataElementsForForm()}
      divisions={await getDivisions()}
      options={await getFormOptions()}
      onSubmit={submitMetadataForm}
    />
  );
}
