import NotFoundMessage from '@/components/NotFoundMessage';

export const metadata = { title: 'Page Not Found' };

export default function NotFound() {
  return <NotFoundMessage title="Page Not Found" href="/" linkText="Back to Home" />;
}
