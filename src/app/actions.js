'use server';

import { cookies } from 'next/headers';
import { CURRENT_USER_COOKIE } from '@/lib/devUser';

/** Temporary, until there is a login: switches who is using GAMMA. */
export async function switchUser(name) {
  (await cookies()).set(CURRENT_USER_COOKIE, name, { path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 365 });
}
