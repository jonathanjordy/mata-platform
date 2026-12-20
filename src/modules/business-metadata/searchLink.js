// A dataset or data element page opened from Search remembers that search in `?fromSearch=`, so its Back button and
// breadcrumbs lead back to the same results, filters included, instead of to the Metadata Repository.

const KEYS = ['q', 'type', 'owner', 'level']; // What a search URL holds (src/app/search/page.js)

/** The search parameters in `fromSearch`, keeping only what Search reads, or null if there is no search in it. */
const searchParamsOf = (fromSearch) => {
  if (typeof fromSearch !== 'string' || !fromSearch) return null;
  const given = new URLSearchParams(fromSearch);
  const kept = new URLSearchParams();
  KEYS.forEach((key) => given.getAll(key).forEach((value) => kept.append(key, value)));
  return kept.get('q')?.trim() ? kept : null;
};

/** Where Back goes for a page opened from Search: { href, query }, or null if it wasn't opened from Search. */
export const backToSearch = (fromSearch) => {
  const params = searchParamsOf(fromSearch);
  return params ? { href: `/search?${params}`, query: params.get('q') } : null;
};

/** `href` with the search it was opened from, so the page it opens can lead back to it. */
export const withSearch = (href, fromSearch) =>
  fromSearch ? `${href}${href.includes('?') ? '&' : '?'}fromSearch=${encodeURIComponent(fromSearch)}` : href;
