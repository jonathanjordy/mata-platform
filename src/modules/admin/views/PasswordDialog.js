'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import Button from '@/components/Button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

/**
 * AD-10: the password Mata made for someone, for the administrator to pass on. Mata keeps only its hash, so this is the
 * one time it shows. A click outside doesn't close it.
 */
const PasswordDialog = ({ person, password, onClose }) => {
  const [copy, setCopy] = useState(null); // 'done', or 'failed' where the browser doesn't allow it, such as over plain HTTP

  const copyBoth = async () => {
    try {
      await navigator.clipboard.writeText(`Email: ${person.email}\nPassword: ${password}`);
      setCopy('done');
      setTimeout(() => setCopy(null), 2000);
    } catch {
      setCopy('failed');
    }
  };

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent
        className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl p-6 sm:p-8 rounded-xl"
        onInteractOutside={(event) => event.preventDefault()}
        data-testid="password-dialog"
      >
        <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">Password for {person.name}</DialogTitle>
        <DialogDescription className="mt-2 text-base leading-relaxed text-gray-600">
          Give this to {person.name}. Mata asks them to choose their own password when they sign in with it.
        </DialogDescription>

        <dl className="mt-6 border border-gray-200 rounded-lg divide-y divide-gray-200">
          <div className="px-4 py-3">
            <dt className="text-xs font-medium text-gray-500">Email</dt>
            <dd className="mt-1 text-sm text-[#1A1A1A] break-all select-all">{person.email}</dd>
          </div>
          <div className="px-4 py-3">
            <dt className="text-xs font-medium text-gray-500">Password</dt>
            <dd className="mt-1 font-mono text-lg text-[#1A1A1A] select-all" data-testid="generated-password">
              {password}
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-sm font-medium text-[#1A1A1A]">
          This password shows only now. If it gets lost, reset it again.
        </p>
        <p className="text-sm text-gray-600" aria-live="polite">
          {copy === 'failed' && 'Your browser doesn’t allow copying here. Click the password to select it, then copy it.'}
        </p>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-8">
          <Button variant="secondary" onClick={copyBoth} data-testid="copy-password-button">
            {copy === 'done' ? <Check className="w-5 h-5" aria-hidden="true" /> : <Copy className="w-5 h-5" aria-hidden="true" />}
            {copy === 'done' ? 'Copied' : 'Copy Email and Password'}
          </Button>
          <Button onClick={onClose} data-testid="password-dialog-done">
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PasswordDialog;
