'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, CircleAlert, Shapes } from 'lucide-react';
import Button from '@/components/Button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

// What a first dataset needs, in the order it is set up: a division to own it, then a data domain for its data elements.
const NEEDS = {
  division: {
    icon: Building2,
    title: 'A division to be the data owner',
    text: 'Every dataset and data element belongs to the division that owns it.',
    href: '/admin?section=divisions',
    link: 'Go to Divisions',
  },
  dataDomain: {
    icon: Shapes,
    title: 'A data domain',
    text: 'Every data element belongs to a subject area, such as Customer or Finance.',
    href: '/admin?section=data-domains',
    link: 'Go to Data Domains',
  },
};

const lead = (missing) =>
  missing.length > 1
    ? 'It seems no division has been added to be the data owner, and no data domain either. Your first metadata needs both.'
    : missing[0] === 'division'
      ? 'It seems no division has been added to be the data owner yet. Your first metadata needs one.'
      : 'It seems no data domain has been added yet. Your first metadata needs one for its data elements.';

/**
 * PRD AD-11: what to set up before a first dataset can be added, for a pop-up of its own or inside another one.
 * `setup` is { missing, isAdministrator } from the Business Metadata module. A platform administrator gets a link to
 * each Admin Panel section; anyone else is told to ask one.
 */
export const SetupNeeded = ({ setup, onClose }) => (
  <div className="flex flex-col p-6 sm:p-8" data-testid="setup-needed">
    <CircleAlert className="w-8 h-8 mb-4 text-gray-500" aria-hidden="true" />
    <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">Oops, you haven’t completed your Mata setup yet</DialogTitle>
    <DialogDescription className="mt-2 text-base leading-relaxed text-gray-600">{lead(setup.missing)}</DialogDescription>

    <ul className="flex flex-col gap-4 mt-6">
      {setup.missing.map((key) => {
        const { icon: Icon, title, text, href, link } = NEEDS[key];
        return (
          <li key={key} className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg" data-testid={`setup-needed-${key}`}>
            <Icon className="w-5 h-5 mt-0.5 shrink-0 text-gray-500" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#1A1A1A]">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">{text}</p>
              {setup.isAdministrator && (
                <Link
                  href={href}
                  className="inline-block mt-2 text-sm font-medium text-[#1A1A1A] underline decoration-2 decoration-[#A7D129] underline-offset-4 hover:decoration-[#96BD24] rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129]"
                  data-testid={`setup-needed-${key}-link`}
                >
                  {link}
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ul>

    {!setup.isAdministrator && (
      <p className="mt-4 text-sm leading-relaxed text-gray-600">
        Ask a platform administrator to add {setup.missing.length > 1 ? 'them' : 'it'} in the Admin Panel.
      </p>
    )}

    <div className="flex justify-end mt-6 sm:mt-8">
      <Button variant="secondary" onClick={onClose} data-testid="setup-needed-close-button">
        Close
      </Button>
    </div>
  </div>
);

/**
 * The same, as a pop-up that is open when the page opens. With `closeHref`, closing it leaves for that page, for a
 * page that can't be used without what is missing.
 */
const SetupNeededDialog = ({ setup, closeHref = null }) => {
  const router = useRouter();
  const [open, setOpen] = useState(setup.missing.length > 0);
  const close = () => {
    setOpen(false);
    if (closeHref) router.push(closeHref);
  };
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && close()}>
      <DialogContent className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl p-0 rounded-xl" data-testid="setup-needed-dialog">
        <SetupNeeded setup={setup} onClose={close} />
      </DialogContent>
    </Dialog>
  );
};

export default SetupNeededDialog;
