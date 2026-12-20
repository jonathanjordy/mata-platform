import { canSubmitMetadata, getFormOptions } from '@/modules/admin';
import { getArchivedElementNames, getDataElementsForForm, getDivisions, getDrafts, getSetupNeeds } from '@/modules/business-metadata';
import EditUnavailable from '@/modules/business-metadata/views/EditUnavailable';
import MetadataSubmission from '@/modules/business-metadata/views/MetadataSubmission';
import SetupNeededDialog from '@/modules/business-metadata/views/SetupNeededDialog';
import { getCurrentUser } from '@/app/currentUser';
import { deleteFormDraft, restoreFormDraft, saveFormDraft, submitMetadataForm } from './actions';

export const metadata = { title: 'Add Metadata' };

export default async function MetadataSubmissionPage() {
  // PRD 4.1: only data stewards, data owners, metadata specialists and platform administrators add metadata.
  const person = await getCurrentUser();
  if (!(await canSubmitMetadata(person))) {
    return <EditUnavailable reason="submit" name="Metadata Repository" backHref="/repository" />;
  }

  // AD-11: with no division or data domain to pick, the form can't be finished, so a pop-up says what to set up first.
  const setup = await getSetupNeeds(person);
  return (
    <>
      <SetupNeededDialog setup={setup} closeHref="/repository" />
      <MetadataSubmission
        existingElements={await getDataElementsForForm()}
        archivedNames={await getArchivedElementNames()}
        divisions={await getDivisions()}
        options={await getFormOptions()}
        onSubmit={submitMetadataForm}
        drafts={await getDrafts(person)}
        draftActions={{ save: saveFormDraft, restore: restoreFormDraft, remove: deleteFormDraft }}
      />
    </>
  );
}
