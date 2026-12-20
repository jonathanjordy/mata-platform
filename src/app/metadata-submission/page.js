import { canSubmitMetadata, getFormOptions } from '@/modules/admin';
import { getArchivedElementNames, getDataElementsForForm, getDivisions, getDrafts } from '@/modules/business-metadata';
import EditUnavailable from '@/modules/business-metadata/views/EditUnavailable';
import MetadataSubmission from '@/modules/business-metadata/views/MetadataSubmission';
import { getCurrentUser } from '@/app/currentUser';
import { deleteFormDraft, restoreFormDraft, saveFormDraft, submitMetadataForm } from './actions';

export const metadata = { title: 'Add Metadata' };

export default async function MetadataSubmissionPage() {
  // PRD 4.1: only data stewards, data owners, metadata specialists and platform administrators add metadata.
  const person = await getCurrentUser();
  if (!(await canSubmitMetadata(person))) {
    return <EditUnavailable reason="submit" name="Metadata Repository" backHref="/repository" />;
  }

  return (
    <MetadataSubmission
      existingElements={await getDataElementsForForm()}
      archivedNames={await getArchivedElementNames()}
      divisions={await getDivisions()}
      options={await getFormOptions()}
      onSubmit={submitMetadataForm}
      drafts={await getDrafts(person)}
      draftActions={{ save: saveFormDraft, restore: restoreFormDraft, remove: deleteFormDraft }}
    />
  );
}
