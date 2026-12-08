'use client';

import { useActionState } from 'react';
import { signIn } from '@/app/login/actions';
import { SubmitButton } from '@/components/SubmitButton';

export function LoginForm() {
  const [state, formAction] = useActionState(signIn, null);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error ? (
        <div
          role="alert"
          className="rounded-md border border-[#f4c7c3] bg-[#fff6f5] px-4 py-3 text-sm font-medium text-[#a3231a]"
        >
          {state.error}
        </div>
      ) : null}

      <div>
        <label htmlFor="email" className="label mb-1.5">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="field"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="label mb-1.5">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field"
          placeholder="••••••••"
        />
      </div>

      <SubmitButton pendingLabel="Signing in…" className="w-full">
        Sign in
      </SubmitButton>
    </form>
  );
}
