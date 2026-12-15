import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { CURRENT_USER_COOKIE } from '@/lib/devUser';
import { resolveCurrentUser } from '@/modules/admin';

/**
 * The user id of the person using Mata, as picked in the header's temporary user switcher, or the `admin` user when
 * nobody was picked. Looked up once per request. Login replaces this.
 */
export const getCurrentUser = cache(async () => resolveCurrentUser((await cookies()).get(CURRENT_USER_COOKIE)?.value));
