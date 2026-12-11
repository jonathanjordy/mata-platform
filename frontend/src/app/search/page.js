import SearchResults from '@/views/SearchResults';

export const metadata = { title: 'Search' };

export default async function SearchPage({ searchParams }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q) ?? '';

  return <SearchResults query={query} />;
}
