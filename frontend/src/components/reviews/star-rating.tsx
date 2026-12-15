'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  value: number;
  onChange?: (rating: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function StarRating({ value, onChange, readonly = false, size = 'md' }: StarRatingProps) {
  const [hover, setHover] = useState(0);
  const active = hover || value;

  const sizeClass = { sm: 'h-3.5 w-3.5', md: 'h-5 w-5', lg: 'h-6 w-6' }[size];

  return (
    <div className="flex items-center gap-0.5" role={readonly ? undefined : 'group'} aria-label={readonly ? `${value} out of 5 stars` : 'Rate out of 5 stars'}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(star)}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          className={cn(
            'transition-colors',
            readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110',
          )}
        >
          <Star
            className={cn(
              sizeClass,
              star <= active
                ? 'fill-amber-400 stroke-amber-400'
                : 'fill-transparent stroke-ink-muted/40',
            )}
            aria-hidden
          />
        </button>
      ))}
    </div>
  );
}

export function RatingBadge({ rating, count }: { rating: number | null; count: number }) {
  if (count === 0 || rating === null) {
    return <span className="text-sm text-ink-muted">No reviews yet</span>;
  }
  return (
    <div className="flex items-center gap-1.5">
      <Star className="h-4 w-4 fill-amber-400 stroke-amber-400" aria-hidden />
      <span className="text-sm font-semibold text-navy">{rating.toFixed(1)}</span>
      <span className="text-xs text-ink-muted">({count} {count === 1 ? 'review' : 'reviews'})</span>
    </div>
  );
}

export function RatingDistribution({ distribution, total }: { distribution: Record<number, number>; total: number }) {
  if (total === 0) return null;
  return (
    <div className="space-y-1.5">
      {[5, 4, 3, 2, 1].map((star) => {
        const count = distribution[star] ?? 0;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        return (
          <div key={star} className="flex items-center gap-2 text-xs">
            <span className="w-3 text-right text-ink-muted">{star}</span>
            <Star className="h-3 w-3 fill-amber-400 stroke-amber-400 shrink-0" aria-hidden />
            <div className="flex-1 overflow-hidden rounded-full bg-line h-2">
              <div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
            </div>
            <span className="w-6 text-right text-ink-muted">{count}</span>
          </div>
        );
      })}
    </div>
  );
}
