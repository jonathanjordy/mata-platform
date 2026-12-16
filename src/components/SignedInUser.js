'use client';

import { useState, useTransition } from 'react';
import { ChevronDown, LogOut } from 'lucide-react';
import { useGuarded } from '@/components/NavigationGuard';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

/** Who is signed in, at the right end of the header. Clicking the name opens a menu with Sign out. */
const SignedInUser = ({ name, onSignOut }) => {
  const guarded = useGuarded();
  const [open, setOpen] = useState(false);
  const [isSigningOut, startSigningOut] = useTransition();

  const signOut = () => {
    setOpen(false);
    guarded(() => startSigningOut(() => onSignOut()));
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={isSigningOut}
          className="flex items-center gap-2 min-w-0 h-10 px-3 rounded-lg text-sm hover:bg-gray-800 data-[state=open]:bg-gray-800 transition-colors disabled:opacity-50"
          data-testid="user-menu-button"
        >
          <span className="truncate font-medium text-white">
            {/* Phones have no room for it next to the name. */}
            <span className="sr-only sm:not-sr-only font-normal text-gray-400">Signed in as </span>
            {name}
          </span>
          <ChevronDown className={`w-4 h-4 shrink-0 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-48 p-1 bg-white border-gray-200 rounded-lg" data-testid="user-menu">
        <button
          type="button"
          onClick={signOut}
          className="flex items-center gap-3 w-full px-3 py-3 rounded-md text-sm font-medium text-left text-[#1A1A1A] hover:bg-gray-50 transition-colors"
          data-testid="sign-out-button"
        >
          <LogOut className="w-5 h-5 shrink-0 text-gray-500" aria-hidden="true" />
          Sign out
        </button>
      </PopoverContent>
    </Popover>
  );
};

export default SignedInUser;
