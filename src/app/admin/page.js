import { getDivisions, getListValues, getPeople, isPlatformAdministrator } from '@/modules/admin';
import { getOpenWork } from '@/modules/approvals';
import { getUsage } from '@/modules/business-metadata';
import AdminNoAccess from '@/modules/admin/views/AdminNoAccess';
import AdminPanel from '@/modules/admin/views/AdminPanel';
import { getCurrentUser } from '@/lib/currentUser';
import * as actions from './actions';

export const metadata = { title: 'Admin Panel' };

export default async function AdminPanelPage({ searchParams }) {
  const { section } = await searchParams;
  const currentUser = await getCurrentUser();
  const people = await getPeople();

  // PRD AD-1: only platform administrators open the Admin Panel.
  if (!(await isPlatformAdministrator(currentUser))) {
    return <AdminNoAccess administrators={people.filter((person) => person.active && person.isPlatformAdministrator).map(({ name }) => name)} />;
  }

  const usage = await getUsage();
  const lists = await getListValues();
  const data = {
    currentUser,
    people,
    divisions: (await getDivisions()).map((division) => ({ ...division, usedBy: usage.divisions[division.name] ?? 0 })),
    lists: Object.fromEntries(
      Object.entries(lists).map(([list, values]) => [list, values.map((value) => ({ ...value, usedBy: usage[list][value.name] ?? 0 }))]),
    ),
    openWork: await getOpenWork(),
  };

  return <AdminPanel sectionId={section} data={data} actions={{ ...actions }} />;
}
