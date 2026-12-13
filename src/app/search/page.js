import { searchMetadata } from '@/modules/business-metadata';
import SearchResults from '@/modules/business-metadata/views/SearchResults';

export const metadata = { title: 'Search' };

const list = (value) => (Array.isArray(value) ? value : value ? [value] : []);

export default async function SearchPage({ searchParams }) {
  const { q, type, owner, level } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q) ?? '';
  const filters = {
    type: ['datasets', 'elements'].includes(type) ? type : 'all',
    owners: list(owner),
    levels: list(level),
  };

  // A new search starts with fresh filters, so the view is keyed by the query.
  return <SearchResults key={query} query={query} filters={filters} results={await searchMetadata(query)} />;
}
