import { notFound } from 'next/navigation';
import { datasets } from '@/data/mockData';
import DatasetDetail from '@/views/DatasetDetail';

export function generateStaticParams() {
  return datasets.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: datasets.find((dataset) => dataset.id === id)?.name ?? 'Dataset Not Found' };
}

export default async function DatasetPage({ params }) {
  const { id } = await params;
  if (!datasets.some((dataset) => dataset.id === id)) notFound();

  return <DatasetDetail id={id} />;
}
