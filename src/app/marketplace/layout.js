import MockupNotice from '@/components/MockupNotice';

export default function DataMarketplaceLayout({ children }) {
  return (
    <>
      <MockupNotice
        area="The Data Marketplace"
        detail="You can browse it and fill a cart, but access requests aren’t sent to anyone or approved yet."
        testId="marketplace-mockup-notice"
      />
      {children}
    </>
  );
}
