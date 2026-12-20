import { notFound } from 'next/navigation';
import { getFormOptions } from '@/modules/admin';
import { getArchivedElementNames, getDataElementsForForm, getDatasetForEdit, getDivisions, getEditBlocker } from '@/modules/business-metadata';
import EditUnavailable from '@/modules/business-metadata/views/EditUnavailable';
import MetadataSubmission from '@/modules/business-metadata/views/MetadataSubmission';
import { getCurrentUser } from '@/app/currentUser';
import { sendDatasetEdit } from '../../../actions';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const dataset = await getDatasetForEdit(id);
  return { title: dataset ? `Edit ${dataset.name}` : 'Dataset Not Found' };
}

// PRD 6.2: a repository dataset is edited in the Add Metadata steps, and the change goes for approval.
export default async function EditDatasetPage({ params }) {
  const { id } = await params;
  const dataset = await getDatasetForEdit(id);
  if (!dataset) notFound();

  const blocker = await getEditBlocker('dataset', dataset.id, await getCurrentUser());
  if (blocker) {
    return <EditUnavailable name={dataset.name} kind="dataset" backHref={`/repository/dataset/${id}`} {...blocker} />;
  }

  return (
    <MetadataSubmission
      existingElements={await getDataElementsForForm()}
      archivedNames={await getArchivedElementNames()}
      divisions={await getDivisions()}
      options={await getFormOptions()}
      recordEdit={{ id, name: dataset.name }}
      initialForm={dataset.form}
      onSubmit={sendDatasetEdit.bind(null, id)}
    />
  );
}
