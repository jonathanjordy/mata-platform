'use client';

import { useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

/**
 * A row's actions behind a three-dot button, each with a line on what it does: [{ id, label, hint, icon, onSelect,
 * disabled, tone }]. `tone: 'danger'` marks one that can't be undone.
 */
const RowMenu = ({ label, actions, testId }) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="p-3 rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-50 data-[state=open]:bg-gray-50 data-[state=open]:text-[#1A1A1A] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129]"
          aria-label={label}
          data-testid={testId}
        >
          <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-1 bg-white border-gray-200 rounded-lg" data-testid={`${testId}-menu`}>
        {actions.map(({ id, label: actionLabel, hint, icon: Icon, onSelect, disabled, tone }) => (
          <button
            key={id}
            type="button"
            disabled={disabled}
            onClick={() => {
              setOpen(false);
              onSelect();
            }}
            className="flex items-start gap-3 w-full px-3 py-3 rounded-md text-left hover:bg-gray-50 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129]"
            data-testid={`${testId}-${id}`}
          >
            <Icon
              className={`w-5 h-5 mt-0.5 shrink-0 ${disabled ? 'text-gray-300' : tone === 'danger' ? 'text-destructive' : 'text-gray-500'}`}
              aria-hidden="true"
            />
            <span>
              <span className={`block text-sm font-medium ${disabled ? 'text-gray-500' : tone === 'danger' ? 'text-destructive' : 'text-[#1A1A1A]'}`}>
                {actionLabel}
              </span>
              {hint && <span className="block text-xs text-gray-500">{hint}</span>}
            </span>
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
};

export default RowMenu;
