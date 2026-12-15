import { JetBrains_Mono, Manrope } from 'next/font/google';
import { getPeople } from '@/modules/admin';
import DevUserSwitcher from '@/components/DevUserSwitcher';
import Layout from '@/components/Layout';
import { switchUser } from './actions';
import { getCurrentUser } from './currentUser';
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
  const currentUserId = await getCurrentUser();
  const people = (await getPeople()).filter((person) => person.active || person.id === currentUserId);
  return (
    <html lang="en" className={`${manrope.variable} ${jetbrainsMono.variable}`}>
      <body>
        <Layout
          headerExtra={
            // Temporary, until there is a login.
            <DevUserSwitcher people={people} currentUserId={currentUserId} onSwitchUser={switchUser} />
          }
        >
          {children}
        </Layout>
      </body>
    </html>
  );
}
