'use client';

import { useState } from 'react';
import Button from '@/components/Button';
import { TextField } from '@/components/FormFields';
import { LoginFrame, useLoginForm } from './LoginFrame';

const LoginForm = ({ onSignIn }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { submit, isBusy, errorOf, change } = useLoginForm(onSignIn);

  return (
    <LoginFrame title="Sign in to Mata" testId="login-page">
      <form action={submit} noValidate className="mt-8 space-y-6" data-testid="login-form">
        <TextField
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={change('email', setEmail)}
          error={errorOf('email')}
          autoComplete="username"
          testId="login-email"
        />
        <TextField
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={change('password', setPassword)}
          error={errorOf('password')}
          autoComplete="current-password"
          testId="login-password"
        />
        <Button type="submit" disabled={isBusy} className="w-full" data-testid="login-submit">
          {isBusy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </LoginFrame>
  );
};

export default LoginForm;
