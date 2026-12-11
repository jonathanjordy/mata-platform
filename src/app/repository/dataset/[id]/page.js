import { notFound } from 'next/navigation';
import { getDataset, getDatasets } from '@/modules/business-metadata';
import DatasetDetail from '@/modules/business-metadata/views/DatasetDetail';

export async function generateStaticParams() {
  return (await getDatasets()).map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: (await getDataset(id))?.name ?? 'Dataset Not Found' };
}

export default async function DatasetPage({ params }) {
  const { id } = await params;
  const dataset = await getDataset(id);
  if (!dataset) notFound();

  return <DatasetDetail dataset={dataset} />;
}
