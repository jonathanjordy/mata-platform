import { notFound } from 'next/navigation';
import { dataElements, datasets } from '@/data/mockData';
import DataElementDetail from '@/views/DataElementDetail';

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: dataElements.find((element) => element.id === id)?.name ?? 'Data Element Not Found' };
}

export default async function DataElementPage({ params, searchParams }) {
  const { id } = await params;
  if (!dataElements.some((element) => element.id === id)) notFound();

  // Set when the user arrived from a dataset page, so the breadcrumbs can lead back to it.
  const { fromDataset } = await searchParams;
  const sourceDataset = datasets.find((dataset) => dataset.id === fromDataset);

  return <DataElementDetail id={id} sourceDataset={sourceDataset} />;
}
