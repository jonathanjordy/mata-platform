import MockupNotice from '@/components/MockupNotice';

export default function DataCatalogLayout({ children }) {
  return (
    <>
      <MockupNotice
        area="The Data Catalog"
        detail="Its tables, profiling, data quality and lineage are examples. They will come from scanning the organization’s databases once Catalog Management is built."
        testId="catalog-mockup-notice"
      />
      {children}
    </>
  );
}
