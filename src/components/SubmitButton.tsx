'use client';

import { useFormStatus } from 'react-dom';
import { cx } from '@/lib/format';
import { buttonStyles } from './ui';

export function SubmitButton({
  children,
  pendingLabel = 'Working…',
  variant = 'primary',
  className,
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  variant?: keyof typeof buttonStyles;
  className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={cx(buttonStyles[variant], className)}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
