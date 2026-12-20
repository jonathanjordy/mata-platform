import { getDivisions, getFormOptions, getListValues, getPeople, isPlatformAdministrator } from '@/modules/admin';
import { getOpenEdits, getOpenWork } from '@/modules/approvals';
import {
  getArchivedElementNames,
  getDataElementForEdit,
  getDataElementsForForm,
  getDatasetForEdit,
  getDivisions as getFormDivisions,
  getRecordsToArchive,
  getRecordsToEdit,
  getSetupNeeds,
  getUsage,
} from '@/modules/business-metadata';
import AdminNoAccess from '@/modules/admin/views/AdminNoAccess';
import AdminPanel from '@/modules/admin/views/AdminPanel';
import ArchiveMetadata from '@/modules/business-metadata/views/ArchiveMetadata';
import EditMetadata from '@/modules/business-metadata/views/EditMetadata';
import ManualEntry from '@/modules/business-metadata/views/ManualEntry';
import SetupNeededDialog from '@/modules/business-metadata/views/SetupNeededDialog';
import { getCurrentUser } from '@/app/currentUser';
import * as actions from './actions';

export const metadata = { title: 'Admin Panel' };

export default async function AdminPanelPage({ searchParams }) {
  const { section, kind, id } = await searchParams;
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
    divisions: (await getDivisions()).map((division) => ({ ...division, usedBy: usage.divisions[division.id] ?? 0 })),
    lists: Object.fromEntries(
      Object.entries(lists).map(([list, values]) => [list, values.map((value) => ({ ...value, usedBy: usage[list][value.id] ?? 0 }))]),
    ),
    openWork: await getOpenWork(),
  };

  // AD-11: with no division or data domain to pick, a pop-up says what to set up before the first record.
  const manualEntry = section === 'manual-entry' && (
    <>
      <SetupNeededDialog setup={await getSetupNeeds(currentUser)} />
      <ManualEntry
        existingElements={await getDataElementsForForm()}
        archivedNames={await getArchivedElementNames()}
        divisions={await getFormDivisions()}
        options={await getFormOptions()}
        onAdd={actions.addManualEntry}
      />
    </>
  );

  return (
    <AdminPanel
      sectionId={section}
      data={data}
      actions={{ ...actions }}
      manualEntry={manualEntry}
      editMetadata={section === 'edit-metadata' && (await editMetadataSection({ kind, id, currentUser }))}
      archiveMetadata={
        section === 'archive-metadata' && (
          <ArchiveMetadata
            records={await getRecordsToArchive(currentUser)}
            initialKind={kind === 'element' ? 'element' : 'dataset'}
            onArchive={actions.archiveMetadata}
            onUnarchive={actions.unarchiveMetadata}
            onDelete={actions.deleteMetadata}
          />
        )
      }
    />
  );
}

/**
 * The Edit Metadata section (PRD AP-53): the list of records to pick from, or with `id` the record of `kind` (dataset
 * or element) to edit.
 */
async function editMetadataSection({ kind, id, currentUser }) {
  const isElement = kind === 'element';
  let editing = null;
  if (id) {
    const record = isElement ? await getDataElementForEdit(id) : await getDatasetForEdit(id);
    const waitingIn = record ? ((await getOpenEdits())[isElement ? 'data_element' : 'dataset'][record.id] ?? null) : null;
    editing = { kind: isElement ? 'element' : 'dataset', record, waitingIn };
  }
  return (
    <EditMetadata
      records={editing ? null : await getRecordsToEdit(currentUser)}
      initialKind={isElement ? 'element' : 'dataset'}
      editing={editing}
      existingElements={editing && !isElement ? await getDataElementsForForm() : []}
      archivedNames={editing && !isElement ? await getArchivedElementNames() : []}
      divisions={await getFormDivisions()}
      options={await getFormOptions()}
      onSave={actions.saveMetadataEdit}
    />
  );
}
