import { notFound } from 'next/navigation';
import { getCatalogAsset, getCatalogAssetIds } from '@/modules/catalog';
import TableDetail from '@/modules/catalog/views/TableDetail';

export async function generateStaticParams() {
  return (await getCatalogAssetIds()).map((id) => ({ id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: (await getCatalogAsset(id))?.name ?? 'Data Asset Not Found' };
}

export default async function TablePage({ params }) {
  const { id } = await params;
  const asset = await getCatalogAsset(id);
  if (!asset) notFound();

  return <TableDetail asset={asset} />;
}
