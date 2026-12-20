import { redirect } from 'next/navigation';
import { getFormOptions } from '@/modules/admin';
import { getSubmissionForEdit } from '@/modules/approvals';
import {
  getArchivedElementNames,
  getDataElementsForForm,
  getDivisions,
  getElementEditForm,
  getSubmissionForm,
} from '@/modules/business-metadata';
import DataElementEdit from '@/modules/business-metadata/views/DataElementEdit';
import MetadataSubmission from '@/modules/business-metadata/views/MetadataSubmission';
import { getCurrentUser } from '@/app/currentUser';
import { resubmit, resubmitElement } from '../../actions';

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: `Edit ${id}` };
}

// PRD AP-34: Edit opens the whole submission in the Add Metadata steps. An Edit ticket for a data element opens in
// the data element edit form instead (PRD 6.2).
export default async function EditSubmissionPage({ params }) {
  const { id } = await params;
  const editing = await getSubmissionForEdit(id, await getCurrentUser());
  // Only the submitter edits, and only a rejected or retracted ticket (AP-31). Anyone else sees the ticket.
  if (!editing) redirect(`/approval-management/${id}`);

  if (editing.elementEdit) {
    const proposed = await getElementEditForm(editing.elementEdit);
    if (!proposed) redirect(`/approval-management/${id}`);
    return (
      <DataElementEdit
        element={{ id: proposed.original.id, name: proposed.original.name }}
        initialForm={proposed.form}
        originalForm={proposed.original.form}
        usedInDatasets={proposed.usedInDatasets}
        takenNames={proposed.original.takenNames}
        divisions={await getDivisions()}
        options={await getFormOptions()}
        editing={editing}
        onSubmit={resubmitElement.bind(null, id)}
      />
    );
  }

  const initialForm = await getSubmissionForm({ datasetId: editing.datasetId, elements: editing.elements });
  if (!initialForm) redirect(`/approval-management/${id}`);

  return (
    <MetadataSubmission
      existingElements={await getDataElementsForForm()}
      archivedNames={await getArchivedElementNames()}
      divisions={await getDivisions()}
      options={await getFormOptions()}
      editing={editing}
      initialForm={initialForm}
      onSubmit={resubmit.bind(null, id)}
    />
  );
}
