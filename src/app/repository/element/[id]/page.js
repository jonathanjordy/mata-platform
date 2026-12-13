import { notFound } from 'next/navigation';
import { getDataElement, getDataset } from '@/modules/business-metadata';
import DataElementDetail from '@/modules/business-metadata/views/DataElementDetail';

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: (await getDataElement(id))?.name ?? 'Data Element Not Found' };
}

export default async function DataElementPage({ params, searchParams }) {
  const { id } = await params;
  const dataElement = await getDataElement(id);
  if (!dataElement) notFound();

  // Set when the user arrived from a dataset page, so the breadcrumbs can lead back to it.
  const { fromDataset } = await searchParams;
  const sourceDataset = await getDataset(fromDataset);

  return (
    <DataElementDetail
      dataElement={dataElement}
      sourceDataset={sourceDataset && { id: sourceDataset.id, title: sourceDataset.title }}
    />
  );
}
