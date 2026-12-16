import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

// Who is signed in, kept in a cookie: "<user id>.<password stamp>.<when it ends>.<signature>". The signature is made with
// SESSION_SECRET, so nobody can write a cookie for someone else. The stamp changes with the person's password, which
// ends the session (PRD AD-10).

export const SESSION_COOKIE = 'mata-session';
export const SESSION_SECONDS = 60 * 60 * 24 * 7;

const sign = (value) => {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error('SESSION_SECRET is not set. See .env.example, or deployment/.env.example for Docker.');
  return createHmac('sha256', secret).update(value).digest('base64url');
};

/** The cookie's value for someone who just signed in, from what the Admin module says about them. */
export function createSession({ id, stamp }) {
  const value = `${id}.${stamp}.${Date.now() + SESSION_SECONDS * 1000}`;
  return `${value}.${sign(value)}`;
}

/** The { id, stamp } in a session cookie, or null when it is missing, changed or over. */
export function readSession(cookie) {
  const [id, stamp, endsAt, signature] = (cookie ?? '').split('.');
  if (!signature) return null;
  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(`${id}.${stamp}.${endsAt}`));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return Number(endsAt) > Date.now() ? { id, stamp } : null;
}
