'use client';

import { useState } from 'react';
import Button from '@/components/Button';
import { TextField } from '@/components/FormFields';
import { LoginFrame, useLoginForm } from '../LoginFrame';

/** PRD AD-10: the first sign-in with a password Mata made. Nothing else opens until they choose their own. */
const NewPasswordForm = ({ email, onSave, onSignOut }) => {
  const [password, setPassword] = useState('');
  const [repeated, setRepeated] = useState('');
  const { submit, isBusy, errorOf, change } = useLoginForm(onSave);

  return (
    <LoginFrame
      title="Choose your password"
      description="You signed in with a password made for you. Choose one only you know to continue."
      testId="new-password-page"
    >
      <form action={submit} noValidate className="mt-8 space-y-6" data-testid="new-password-form">
        {/* Not shown: tells a password manager whose password this is. */}
        <input type="email" name="email" value={email} autoComplete="username" readOnly hidden />
        <TextField
          id="new-password"
          label="New password"
          type="password"
          value={password}
          onChange={change('new-password', setPassword)}
          error={errorOf('new-password')}
          hint="At least 8 characters."
          autoComplete="new-password"
        />
        <TextField
          id="repeat-password"
          label="New password again"
          type="password"
          value={repeated}
          onChange={change('repeat-password', setRepeated)}
          error={errorOf('repeat-password')}
          autoComplete="new-password"
        />
        <Button type="submit" disabled={isBusy} className="w-full" data-testid="new-password-submit">
          {isBusy ? 'Saving…' : 'Save and Continue'}
        </Button>
      </form>
      <form action={onSignOut} className="mt-6 text-center text-sm text-gray-600">
        Signed in as {email}.{' '}
        <button
          type="submit"
          className="font-medium text-[#1A1A1A] underline decoration-2 decoration-[#A7D129] underline-offset-4 hover:decoration-[#96BD24]"
          data-testid="new-password-sign-out"
        >
          Sign out
        </button>
      </form>
    </LoginFrame>
  );
};

export default NewPasswordForm;
