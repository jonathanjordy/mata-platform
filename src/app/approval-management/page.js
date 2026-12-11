import { getIncomingApprovals, getSubmissions } from '@/modules/approvals';
import ApprovalManagement from '@/modules/approvals/views/ApprovalManagement';

export const metadata = { title: 'Approval Management' };

export default async function ApprovalManagementPage() {
  return (
    <ApprovalManagement
      submissions={await getSubmissions()}
      incomingApprovals={await getIncomingApprovals()}
    />
  );
}
