'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSession, SESSION_COOKIE, SESSION_SECONDS } from '@/lib/session';
import { checkSignIn, choosePassword } from '@/modules/admin';
import { getSignedIn } from '@/app/currentUser';
import { safePath } from './safePath';

const startSession = async (person) =>
  (await cookies()).set(SESSION_COOKIE, createSession(person), {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: (await headers()).get('x-forwarded-proto') === 'https',
    maxAge: SESSION_SECONDS,
  });

/** Signs someone in and opens the page they came for. Returns { errors }, by field, when it didn't work. */
export async function signIn(next, _previous, form) {
  const email = String(form.get('email') ?? '');
  const password = String(form.get('password') ?? '');
  const errors = {};
  if (!email.trim()) errors.email = 'Enter your email.';
  if (!password) errors.password = 'Enter your password.';
  if (Object.keys(errors).length > 0) return { errors };

  const person = await checkSignIn({ email, password });
  if (!person) return { errors: { password: 'The email or password is wrong. Try again.' } };

  await startSession(person);
  const page = safePath(next);
  redirect(person.mustChangePassword ? `/login/new-password?next=${encodeURIComponent(page)}` : page);
}

/** Saves the password someone chose in place of the one Mata made (PRD AD-10), then opens the page they came for. */
export async function saveNewPassword(next, _previous, form) {
  const password = String(form.get('new-password') ?? '');
  if (!password) return { errors: { 'new-password': 'Enter a new password.' } };
  if (password !== String(form.get('repeat-password') ?? '')) {
    return { errors: { 'repeat-password': 'The two passwords are different. Type the new one again.' } };
  }

  const signedIn = await getSignedIn();
  if (!signedIn) redirect('/login');
  let person;
  try {
    person = await choosePassword({ id: signedIn.id, password });
  } catch (error) {
    return { errors: { 'new-password': error.message } };
  }
  await startSession(person); // The old session ended with the old password
  redirect(safePath(next));
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/login');
}
