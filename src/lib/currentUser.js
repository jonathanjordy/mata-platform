import 'server-only';
import { cookies } from 'next/headers';
import { CURRENT_USER_COOKIE, DEFAULT_USER } from './devUser';

/** The name of the person using GAMMA, as picked in the header's temporary user switcher. */
export async function getCurrentUser() {
  return (await cookies()).get(CURRENT_USER_COOKIE)?.value || DEFAULT_USER;
}
