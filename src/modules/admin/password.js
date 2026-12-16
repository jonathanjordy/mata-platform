import 'server-only';
import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

// Checked when there is no password to compare with, so a wrong email takes as long to refuse as a wrong password.
const NO_PASSWORD = `scrypt$16384$8$1$${Buffer.alloc(16).toString('base64')}$${Buffer.alloc(64).toString('base64')}`;

/** What users.password_hash keeps for `password`: scrypt$N$r$p$salt$hash (docs/ERD.md). */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString('base64')}$${hash.toString('base64')}`;
}

/** Whether `password` is the one kept in `stored`, a users.password_hash. */
export async function isPassword(password, stored) {
  const [, N, r, p, salt, hash] = (stored ?? NO_PASSWORD).split('$');
  const expected = Buffer.from(hash, 'base64');
  const actual = await scryptAsync(password, Buffer.from(salt, 'base64'), expected.length, { N: Number(N), r: Number(r), p: Number(p) });
  return timingSafeEqual(actual, expected) && Boolean(stored);
}

const LETTERS_AND_DIGITS = 'abcdefghjkmnpqrstuvwxyz23456789'; // Without i, l, o, 0 and 1, which are easy to mix up

/** A random password that is easy to read out and type, such as `k7mw-p4xt-9hdr`. */
export function generatePassword() {
  const group = () => Array.from({ length: 4 }, () => LETTERS_AND_DIGITS[randomInt(LETTERS_AND_DIGITS.length)]).join('');
  return [group(), group(), group()].join('-');
}

/** Changes whenever the password does. A session keeps it, so a new password ends every session opened with the old one. */
export const passwordStamp = (stored) => createHash('sha256').update(stored ?? '').digest('base64url').slice(0, 16);
