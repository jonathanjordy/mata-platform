import { notFound } from 'next/navigation';
import { catalogData } from '@/data/catalogData';
import TableDetail from '@/views/TableDetail';

export function generateStaticParams() {
  return catalogData.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: catalogData.find((asset) => asset.id === id)?.name ?? 'Data Asset Not Found' };
}

export default async function TablePage({ params }) {
  const { id } = await params;
  if (!catalogData.some((asset) => asset.id === id)) notFound();

  return <TableDetail id={id} />;
}
