import { getPeople, isPlatformAdministrator } from '@/modules/admin';
import AdminNoAccess from '@/modules/admin/views/AdminNoAccess';
import { getSetupNeeds } from '@/modules/business-metadata';
import BulkUpload from '@/modules/business-metadata/views/BulkUpload';
import SetupNeededDialog from '@/modules/business-metadata/views/SetupNeededDialog';
import { getCurrentUser } from '@/app/currentUser';
import { addBulkUpload, previewBulkUpload } from '../actions';

export const metadata = { title: 'Bulk Upload' };

// PRD 6.8: Manual Entry for many records at once, so only platform administrators open it (AD-1).
export default async function BulkUploadPage() {
  const currentUser = await getCurrentUser();
  if (!(await isPlatformAdministrator(currentUser))) {
    const administrators = (await getPeople()).filter((person) => person.active && person.isPlatformAdministrator);
    return <AdminNoAccess administrators={administrators.map(({ name }) => name)} />;
  }
  // AD-11: with no division or data domain to pick, a pop-up says what to set up before the first upload.
  return (
    <>
      <SetupNeededDialog setup={await getSetupNeeds(currentUser)} />
      <BulkUpload templateHref="/admin/bulk-upload/template" onPreview={previewBulkUpload} onAdd={addBulkUpload} />
    </>
  );
}
