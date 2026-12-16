import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { readSession, SESSION_COOKIE } from '@/lib/session';
import { getActiveUser } from '@/modules/admin';

/** The person signed in, as { id, mustChangePassword }, or null. Looked up once per request. */
export const getSignedIn = cache(async () => {
  const session = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  return session && getActiveUser(session);
});

/** The user id of the person signed in, or null. Someone who must still choose a password isn't in yet (PRD AD-10). */
export async function getSignedInUser() {
  const person = await getSignedIn();
  return person && !person.mustChangePassword ? person.id : null;
}

/** The user id of the person using Mata. src/proxy.js already sends anyone else to the login page. */
export async function getCurrentUser() {
  const userId = await getSignedInUser();
  if (!userId) throw new Error('You are signed out. Sign in again.');
  return userId;
}
