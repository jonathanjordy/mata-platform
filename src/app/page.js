import { getMetadataStats } from '@/modules/business-metadata';
import Home from './Home';

export default async function HomePage() {
  return <Home stats={await getMetadataStats()} />;
}
