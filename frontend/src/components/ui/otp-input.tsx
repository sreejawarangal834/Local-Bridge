'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export function OtpInput({
  value,
  onChange,
  onComplete,
  disabled,
  invalid,
  ariaLabel = 'OTP code',
}: {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  ariaLabel?: string;
}) {
  const length = 6;
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const [focusIndex, setFocusIndex] = useState(0);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  const setDigit = (index: number, digit: string) => {
    const chars = value.padEnd(length, ' ').split('');
    chars[index] = digit;
    const next = chars.join('').replace(/ /g, '').slice(0, length);
    onChange(next);
    if (digit && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }
    if (next.length === length) {
      onComplete?.(next);
    }
  };

  return (
    <div className="flex gap-2 sm:gap-3" role="group" aria-label={ariaLabel}>
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          ref={(el) => {
            inputs.current[index] = el;
          }}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          disabled={disabled}
          aria-label={`Digit ${index + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          value={value[index] ?? ''}
          onFocus={() => setFocusIndex(index)}
          onChange={(event) => {
            const raw = event.target.value.replace(/\D/g, '');
            if (!raw) return;
            if (raw.length > 1) {
              const next = (value.slice(0, index) + raw).slice(0, length);
              onChange(next);
              const target = Math.min(index + raw.length, length - 1);
              inputs.current[target]?.focus();
              if (next.length === length) onComplete?.(next);
              return;
            }
            setDigit(index, raw);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Backspace') {
              event.preventDefault();
              if (value[index]) {
                const chars = value.split('');
                chars.splice(index, 1);
                onChange(chars.join(''));
              } else if (index > 0) {
                const chars = value.split('');
                chars.splice(index - 1, 1);
                onChange(chars.join(''));
                inputs.current[index - 1]?.focus();
              }
            } else if (event.key === 'ArrowLeft' && index > 0) {
              event.preventDefault();
              inputs.current[index - 1]?.focus();
            } else if (event.key === 'ArrowRight' && index < length - 1) {
              event.preventDefault();
              inputs.current[index + 1]?.focus();
            }
          }}
          onPaste={(event) => {
            event.preventDefault();
            const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
            if (pasted) {
              onChange(pasted);
              const target = Math.min(pasted.length, length - 1);
              inputs.current[target]?.focus();
              if (pasted.length === length) onComplete?.(pasted);
            }
          }}
          className={cn(
            'h-12 w-10 sm:h-14 sm:w-12 rounded-xl border bg-white text-center text-lg font-semibold text-navy',
            'transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-brand/25',
            invalid ? 'border-red-400 focus:border-red-500' : 'border-line focus:border-emerald-brand',
            focusIndex === index && !invalid && 'border-emerald-brand',
          )}
        />
      ))}
    </div>
  );
}
