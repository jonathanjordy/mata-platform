import { redirect } from 'next/navigation';
import { getSignedInUser } from '@/app/currentUser';
import { signIn } from './actions';
import LoginForm from './LoginForm';
import { safePath } from './safePath';

export const metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }) {
  const next = safePath((await searchParams).next);
  if (await getSignedInUser()) redirect(next);
  return <LoginForm onSignIn={signIn.bind(null, next)} />;
}
