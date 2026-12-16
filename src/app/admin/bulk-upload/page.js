import { getPeople, isPlatformAdministrator } from '@/modules/admin';
import AdminNoAccess from '@/modules/admin/views/AdminNoAccess';
import BulkUpload from '@/modules/business-metadata/views/BulkUpload';
import { getCurrentUser } from '@/app/currentUser';
import { addBulkUpload, previewBulkUpload } from '../actions';

export const metadata = { title: 'Bulk Upload' };

// PRD 6.8: Manual Entry for many records at once, so only platform administrators open it (AD-1).
export default async function BulkUploadPage() {
  if (!(await isPlatformAdministrator(await getCurrentUser()))) {
    const administrators = (await getPeople()).filter((person) => person.active && person.isPlatformAdministrator);
    return <AdminNoAccess administrators={administrators.map(({ name }) => name)} />;
  }
  return <BulkUpload templateHref="/admin/bulk-upload/template" onPreview={previewBulkUpload} onAdd={addBulkUpload} />;
}
