import { Suspense } from 'react';
import MetadataRepository from '@/views/MetadataRepository';

export const metadata = { title: 'Metadata Repository' };

export default function RepositoryPage() {
  // The view reads ?tab= in the browser, which Next.js requires to sit inside Suspense.
  return (
    <Suspense fallback={null}>
      <MetadataRepository />
    </Suspense>
  );
}
