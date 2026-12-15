'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/Button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

/**
 * Tells people that an area is a mock-up, not a working page, and points them to the Metadata Repository.
 * Put it in the area's route layout: it shows each time someone opens the area, and stays closed while
 * they move between its pages.
 */
const MockupNotice = ({ area, detail, testId }) => {
  const [open, setOpen] = useState(true);
  const router = useRouter();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl p-6 sm:p-8 rounded-xl" data-testid={testId}>
        <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">
          This page is currently still a mock-up
        </DialogTitle>
        <DialogDescription asChild>
          <div className="mt-2 space-y-3 text-base leading-relaxed text-gray-600">
            <p>{area} isn’t a working page yet. It shows sample data to give an idea of what is planned, and isn’t connected to anything real.</p>
            <p>{detail}</p>
            <p>To see what already works, try the Metadata Repository instead.</p>
          </div>
        </DialogDescription>
        <div className="mt-8 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <Button variant="secondary" onClick={() => setOpen(false)} data-testid={`${testId}-stay`}>
            Stay on this page
          </Button>
          <Button onClick={() => router.push('/repository')} data-testid={`${testId}-repository`}>
            Go to Metadata Repository
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MockupNotice;
