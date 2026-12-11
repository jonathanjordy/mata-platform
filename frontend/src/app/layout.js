import { JetBrains_Mono, Manrope } from 'next/font/google';
import Layout from '@/components/Layout';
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
    default: 'GAMMA | Enterprise Metadata Management & Data Marketplace',
    template: '%s | GAMMA',
  },
  description: 'GAMMA - Enterprise Metadata Management & Data Marketplace',
};

export const viewport = {
  themeColor: '#000000',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${manrope.variable} ${jetbrainsMono.variable}`}>
      <body>
        <Layout>{children}</Layout>
      </body>
    </html>
  );
}
