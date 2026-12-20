'use client';

import { useId } from 'react';

/**
 * A button that can't be used yet, shown grey with `hint` above it on hover or focus, so people learn why instead of
 * missing it. It stays focusable (aria-disabled, not disabled) so keyboard and screen reader users get the hint too.
 * `className` is the button's resting look, without hover colors.
 */
const UnavailableButton = ({ className, hint, children, ...props }) => {
  const hintId = useId();
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        aria-disabled="true"
        aria-describedby={hintId}
        onClick={(event) => event.preventDefault()}
        className={`${className} opacity-50 cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129]`}
        {...props}
      >
        {children}
      </button>
      <span
        role="tooltip"
        id={hintId}
        className="pointer-events-none absolute bottom-full right-0 z-10 mb-2 w-max max-w-xs rounded-lg bg-[#1A1A1A] px-3 py-2 text-xs font-medium leading-4 text-white shadow-[0_6px_16px_rgba(0,0,0,0.08)] invisible opacity-0 transition-opacity duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 motion-reduce:transition-none"
      >
        {hint}
      </span>
    </span>
  );
};

export default UnavailableButton;
