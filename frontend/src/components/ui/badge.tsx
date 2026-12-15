import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function Badge({
  className,
  tone = 'neutral',
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: 'neutral' | 'emerald' | 'navy' | 'amber' }) {
  const tones = {
    neutral: 'bg-navy-faint text-ink-muted border-transparent',
    emerald: 'bg-emerald-brand-faint text-emerald-brand-dark border-emerald-brand/20',
    navy: 'bg-navy text-white border-transparent',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
