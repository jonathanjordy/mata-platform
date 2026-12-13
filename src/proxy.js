import { NextResponse } from 'next/server';

/**
 * Help opens in a new tab, which is a fresh page load, and a fresh page load brings GAMMA's sample data back
 * (src/lib/sampleStore.js). This header tells the store to leave it, so opening Help doesn't undo what someone was
 * trying out in their other tab. It goes away with the sample data, once there is a database.
 */
export function proxy(request) {
  const headers = new Headers(request.headers);
  headers.set('x-gamma-keep-sample-data', '1');
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ['/help', '/help/:path*'],
};
