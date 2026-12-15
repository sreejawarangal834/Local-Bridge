import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatSalary(min: number, max: number): string {
  const fmt = (value: number) =>
    value >= 100000 ? `${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 1)}L` : `${Math.round(value / 1000)}k`;
  return `₹${fmt(min)}–₹${fmt(max)}/mo`;
}

export function timeAgo(iso: string): string {
  const diffDays = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${diffDays < 14 ? '' : 's'} ago`;
  return `${Math.floor(diffDays / 30)} month${diffDays < 60 ? '' : 's'} ago`;
}
