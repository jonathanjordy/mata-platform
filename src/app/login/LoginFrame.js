'use client';

import { useActionState, useEffect, useState } from 'react';

/** The page around the sign-in forms: the logo, a title, and what is below it. */
export const LoginFrame = ({ title, description, testId, children }) => (
  <main className="min-h-dvh flex items-center justify-center px-6 py-12 bg-white" data-testid={testId}>
    <div className="w-full max-w-sm animate-fade-in">
      <div className="w-24 h-24 mx-auto bg-[#A7D129] rounded-2xl flex items-center justify-center" aria-hidden="true">
        <span className="text-4xl font-bold text-[#1A1A1A]">M</span>
      </div>
      <h1 className="mt-8 text-3xl font-semibold tracking-tight text-center text-[#1A1A1A]">{title}</h1>
      {description && <p className="mt-3 text-base leading-relaxed text-center text-gray-600 text-pretty">{description}</p>}
      {children}
    </div>
  </main>
);

/**
 * Sends a form to `action`, which returns { errors } by field id when it didn't work. The first field with an error gets
 * the focus, and an error goes away once its field changes.
 */
export const useLoginForm = (action) => {
  const [result, submit, isBusy] = useActionState(action, { errors: {} });
  const [dismissed, setDismissed] = useState({ result: null, fields: [] }); // Errors whose field was changed since

  const errorOf = (field) =>
    dismissed.result === result && dismissed.fields.includes(field) ? undefined : result.errors[field];
  const change = (field, set) => (value) => {
    set(value);
    setDismissed((last) => ({ result, fields: [...(last.result === result ? last.fields : []), field] }));
  };

  useEffect(() => {
    const [first] = Object.keys(result.errors);
    if (first) document.getElementById(first)?.focus();
  }, [result]);

  return { submit, isBusy, errorOf, change };
};
