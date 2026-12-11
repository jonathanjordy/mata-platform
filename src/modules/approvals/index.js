import 'server-only';
import { incomingApprovals, submissions } from './mockData';

// The Approvals module's public functions: the only way the rest of the app gets its data.

export async function getSubmissions() {
  return submissions;
}

export async function getIncomingApprovals() {
  return incomingApprovals;
}
