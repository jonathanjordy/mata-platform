import { NextResponse } from 'next/server';
import { readSession, SESSION_COOKIE } from '@/lib/session';
import { getActiveUser } from '@/modules/admin';

const NEW_PASSWORD = '/login/new-password';

/**
 * Runs before every page and server action: without a signed-in, active person, it goes to the login page instead. Someone
 * whose password Mata made goes to choose their own first (PRD AD-10).
 */
export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  if (pathname === '/login') return NextResponse.next();

  const session = readSession(request.cookies.get(SESSION_COOKIE)?.value);
  const person = session && (await getActiveUser(session));
  if (person && (!person.mustChangePassword || pathname === NEW_PASSWORD)) return NextResponse.next();

  const instead = new URL(person ? NEW_PASSWORD : '/login', request.url);
  if (pathname !== '/' && pathname !== NEW_PASSWORD) instead.searchParams.set('next', pathname + search);
  return NextResponse.redirect(instead, 303); // 303: a form that was being sent opens that page, not posts to it
}

export const config = { matcher: ['/((?!_next/|favicon.ico).*)'] };
