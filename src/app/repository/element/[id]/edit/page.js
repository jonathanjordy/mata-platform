import { notFound } from 'next/navigation';
import { getFormOptions } from '@/modules/admin';
import { getDataElementForEdit, getDivisions, getEditBlocker } from '@/modules/business-metadata';
import DataElementEdit from '@/modules/business-metadata/views/DataElementEdit';
import EditUnavailable from '@/modules/business-metadata/views/EditUnavailable';
import { getCurrentUser } from '@/app/currentUser';
import { sendElementEdit } from '../../../actions';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const element = await getDataElementForEdit(id);
  return { title: element ? `Edit ${element.name}` : 'Data Element Not Found' };
}

// PRD 6.2: a repository data element is edited on its own, and the change goes for approval.
export default async function EditDataElementPage({ params }) {
  const { id } = await params;
  const element = await getDataElementForEdit(id);
  if (!element) notFound();

  const blocker = await getEditBlocker('data_element', element.id, await getCurrentUser());
  if (blocker) {
    return <EditUnavailable name={element.name} kind="data element" backHref={`/repository/element/${id}`} {...blocker} />;
  }

  return (
    <DataElementEdit
      element={{ id, name: element.name }}
      initialForm={element.form}
      usedInDatasets={element.usedInDatasets}
      takenNames={element.takenNames}
      divisions={await getDivisions()}
      options={await getFormOptions()}
      onSubmit={sendElementEdit.bind(null, id)}
    />
  );
}
