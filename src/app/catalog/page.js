import { getCatalogAssets } from '@/modules/catalog';
import DataCatalog from '@/modules/catalog/views/DataCatalog';

export const metadata = { title: 'Data Catalog' };

export default async function DataCatalogPage() {
  return <DataCatalog assets={await getCatalogAssets()} />;
}
