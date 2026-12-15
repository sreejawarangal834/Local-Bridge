import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn(
          'block w-full rounded-xl border border-line bg-white px-3.5 h-11 text-[15px] text-ink placeholder:text-ink-muted/70',
          'transition-colors focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/25',
          'disabled:bg-cream disabled:text-ink-muted',
          className,
        )}
        {...props}
      />
    );
  },
);
