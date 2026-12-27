import React, { useState } from 'react';
import { lw } from '../../lib/liveWallApi';
import { Field, Problem, primary } from './ui';

// Sign up, log in, ask for a reset link, or choose a new password: one form, four modes.
export const AccountForm = ({ start = 'login', resetToken, onDone }) => {
  const [mode, setMode] = useState(resetToken ? 'reset' : start);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const go = (m) => { setMode(m); setError(''); setSent(false); };

  const submit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true); setError('');
    try {
      await lw(`/${mode}`, { method: 'POST', body: { ...body, token: resetToken } });
      if (mode === 'forgot') setSent(true); else onDone();
    } catch (x) { setError(x.message); }
    setBusy(false);
  };
  const title = { signup: 'Create your account', login: 'Log in', forgot: 'Forgot your password?', reset: 'Choose a new password' }[mode];
  const label = { signup: 'Continue to payment', login: 'Log in', forgot: 'Email me a link', reset: 'Save password' }[mode];
  const link = 'font-semibold text-brand-navy underline underline-offset-4 min-h-11';
  return (
    <form onSubmit={submit} className="grid gap-4">
      <h2 className="text-2xl font-bold text-brand-navy">{title}</h2>
      {mode === 'signup' && <p className="text-brand-text-body">You will use this email and password to open your portal before and during the event.</p>}
      {mode === 'forgot' && <p className="text-brand-text-body">We will email you a link. If it does not arrive in a few minutes, check your spam folder or message us on WhatsApp.</p>}
      {mode === 'signup' && <Field id="name" label="Your name" autoComplete="name" required maxLength={80} />}
      {mode !== 'reset' && <Field id="email" label="Email" type="email" autoComplete="email" required maxLength={120} />}
      {mode === 'signup' && <Field id="phone" label="Phone number" type="tel" autoComplete="tel" required maxLength={20} />}
      {mode !== 'forgot' && <Field id="password" label={mode === 'reset' ? 'New password' : 'Password'} hint={mode === 'login' ? undefined : 'At least 8 characters'} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'login' ? undefined : 8} maxLength={72} />}
      <Problem>{error}</Problem>
      {sent ? <p role="status" className="font-semibold text-brand-navy">If that email has an account, the link is on its way. It works for one hour.</p>
        : <button className={primary} disabled={busy}>{busy ? 'Please wait' : label}</button>}
      <div className="flex flex-wrap gap-x-6">
        {mode === 'signup' && <button type="button" className={link} onClick={() => go('login')}>I already have an account</button>}
        {mode === 'login' && <button type="button" className={link} onClick={() => go('forgot')}>Forgot password</button>}
        {mode === 'login' && start === 'signup' && <button type="button" className={link} onClick={() => go('signup')}>Create an account</button>}
        {mode === 'forgot' && <button type="button" className={link} onClick={() => go('login')}>Back to log in</button>}
      </div>
    </form>
  );
};
