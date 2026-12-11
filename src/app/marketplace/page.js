import { getListings } from '@/modules/marketplace';
import DataMarketplace from '@/modules/marketplace/views/DataMarketplace';

export const metadata = { title: 'Data Marketplace' };

export default async function DataMarketplacePage() {
  return <DataMarketplace listings={await getListings()} />;
}
