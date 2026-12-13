import { getCatalogAssets } from '@/modules/catalog';
import DataCatalog from '@/modules/catalog/views/DataCatalog';

export const metadata = { title: 'Data Catalog' };

export default async function DataCatalogPage({ searchParams }) {
  const { type } = await searchParams;
  return <DataCatalog assets={await getCatalogAssets()} initialType={type} />;
}
