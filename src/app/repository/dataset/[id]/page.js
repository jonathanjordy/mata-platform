import { notFound } from 'next/navigation';
import { getDataset } from '@/modules/business-metadata';
import DatasetDetail from '@/modules/business-metadata/views/DatasetDetail';

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: (await getDataset(id))?.title ?? 'Dataset Not Found' };
}

export default async function DatasetPage({ params, searchParams }) {
  const { id } = await params;
  const dataset = await getDataset(id);
  if (!dataset) notFound();

  // Set when the user arrived from Search, so Back can return to the same results.
  const { fromSearch } = await searchParams;
  return <DatasetDetail dataset={dataset} fromSearch={typeof fromSearch === 'string' ? fromSearch : null} />;
}
