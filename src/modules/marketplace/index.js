import 'server-only';
import { marketplaceData } from './mockData';

// The Marketplace module's public functions: the only way the rest of the app gets its data.

export async function getListings() {
  return marketplaceData;
}
