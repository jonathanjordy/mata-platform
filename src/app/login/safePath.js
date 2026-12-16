const HERE = 'http://mata';

/** `next` when it is a page of Mata, or the home page: a login link must not be able to lead to another site. */
export function safePath(next) {
  if (typeof next !== 'string' || !next.startsWith('/') || !URL.canParse(next, HERE)) return '/';
  const url = new URL(next, HERE);
  return url.origin === HERE && !url.pathname.startsWith('//') ? url.pathname + url.search : '/';
}
