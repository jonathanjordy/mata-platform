'use server';

import { cookies } from 'next/headers';
import { CURRENT_USER_COOKIE } from '@/lib/devUser';

/** Temporary, until there is a login: switches who is using Mata, by user id. */
export async function switchUser(userId) {
  if (!/^\d+$/.test(String(userId))) return;
  (await cookies()).set(CURRENT_USER_COOKIE, String(userId), { path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 365 });
}
