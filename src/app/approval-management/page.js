import { Suspense } from 'react';
import { getTickets } from '@/modules/approvals';
import ApprovalManagement from '@/modules/approvals/views/ApprovalManagement';
import { getCurrentUser } from '@/lib/currentUser';

export const metadata = { title: 'Approval Management' };

export default async function ApprovalManagementPage() {
  const currentUser = await getCurrentUser(); // Reading the cookie also keeps this page from being built ahead of time

  // The view reads ?tab= in the browser, which Next.js requires to sit inside Suspense.
  return (
    <Suspense fallback={null}>
      <ApprovalManagement tickets={await getTickets(currentUser)} />
    </Suspense>
  );
}
