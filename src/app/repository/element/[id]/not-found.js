import NotFoundMessage from '@/components/NotFoundMessage';

export default function DataElementNotFound() {
  return (
    <NotFoundMessage
      title="Data Element Not Found"
      href="/repository?tab=elements"
      linkText="Back to Repository"
    />
  );
}
