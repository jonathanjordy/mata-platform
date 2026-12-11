import { Suspense } from 'react';
import { getDataElements, getDatasets } from '@/modules/business-metadata';
import MetadataRepository from '@/modules/business-metadata/views/MetadataRepository';

export const metadata = { title: 'Metadata Repository' };

export default async function RepositoryPage() {
  // The view reads ?tab= in the browser, which Next.js requires to sit inside Suspense.
  return (
    <Suspense fallback={null}>
      <MetadataRepository datasets={await getDatasets()} dataElements={await getDataElements()} />
    </Suspense>
  );
}
