import { redirect } from 'next/navigation';
import { getSignedIn } from '@/app/currentUser';
import { getPerson } from '@/modules/admin';
import { saveNewPassword, signOut } from '../actions';
import { safePath } from '../safePath';
import NewPasswordForm from './NewPasswordForm';

export const metadata = { title: 'Choose your password' };

export default async function NewPasswordPage({ searchParams }) {
  const next = safePath((await searchParams).next);
  const signedIn = await getSignedIn();
  if (!signedIn) redirect('/login');
  if (!signedIn.mustChangePassword) redirect(next);
  const { email } = await getPerson(signedIn.id);
  return <NewPasswordForm email={email} onSave={saveNewPassword.bind(null, next)} onSignOut={signOut} />;
}
