import { JetBrains_Mono, Manrope } from 'next/font/google';
import { getPerson } from '@/modules/admin';
import Layout from '@/components/Layout';
import SignedInUser from '@/components/SignedInUser';
import { signOut } from './login/actions';
import { getSignedInUser } from './currentUser';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata = {
  title: {
    default: 'Mata | Enterprise Metadata Management Platform',
    template: '%s | Mata',
  },
  description: 'Mata - Enterprise Metadata Management Platform',
};

export const viewport = {
  themeColor: '#000000',
};

export default async function RootLayout({ children }) {
  const userId = await getSignedInUser(); // Nobody, on the login page
  const person = userId && (await getPerson(userId));
  return (
    <html lang="en" className={`${manrope.variable} ${jetbrainsMono.variable}`}>
      <body>
        <Layout headerExtra={person && <SignedInUser name={person.name} onSignOut={signOut} />}>
          {children}
        </Layout>
      </body>
    </html>
  );
}
