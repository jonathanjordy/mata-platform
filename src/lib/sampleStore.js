import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';

/**
 * Sample data kept in memory until there is a database. Changes made by clicking around stay while you move inside
 * GAMMA, so a whole flow can be tried, but loading a page fresh (reloading it, typing its address) brings the sample
 * data back. Nothing anyone does is kept for good. Help pages are the exception: they open in a new tab, so they read
 * the sample data without bringing it back (src/proxy.js marks them).
 *
 * Returns `data`, the array or object to read and change in place, and `sync()`, to await at the top of every
 * function that uses it. Global because Next.js can load a module more than once.
 */
export const sampleStore = (key, seed) => {
  const data = (globalThis[key] ??= structuredClone(seed));
  const restore = () => {
    if (Array.isArray(data)) return data.splice(0, data.length, ...structuredClone(seed));
    Object.keys(data).forEach((id) => delete data[id]);
    Object.assign(data, structuredClone(seed));
  };

  // Once per request. Only a fresh page load asks for an HTML page; moving inside GAMMA, refreshing after an action
  // and the action itself ask for other content. (Next.js hides its own `rsc` header from this code.)
  const sync = cache(async () => {
    const request = await headers();
    if (request.get('accept')?.includes('text/html') && !request.has('x-gamma-keep-sample-data')) restore();
  });

  return { data, sync };
};
