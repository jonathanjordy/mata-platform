import { getBulkUploadTemplate } from '@/modules/business-metadata';
import { getCurrentUser } from '@/app/currentUser';
import { isPlatformAdministrator } from '@/modules/admin';

/** The bulk upload template (PRD 6.8), made when it is downloaded, so its dropdowns offer what forms offer now. */
export async function GET() {
  const person = await getCurrentUser();
  if (!(await isPlatformAdministrator(person))) {
    return new Response('Only platform administrators can download this template.', { status: 403 });
  }
  return new Response(await getBulkUploadTemplate(person), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="mata-bulk-upload-template.xlsx"',
      'Cache-Control': 'no-store',
    },
  });
}
