import Link from 'next/link';
import {
  Zap,
  Droplets,
  Hammer,
  Wrench,
  PaintRoller,
  Store,
  TrendingUp,
  Truck,
  Stethoscope,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PROFESSION_CATEGORIES } from '@/lib/types';

const ICONS: Record<string, LucideIcon> = {
  electrician: Zap,
  plumber: Droplets,
  carpenter: Hammer,
  mechanic: Wrench,
  painter: PaintRoller,
  'shop-assistant': Store,
  'sales-executive': TrendingUp,
  'delivery-worker': Truck,
  'medical-representative': Stethoscope,
  'other-professionals': Users,
};

export function CategoryGrid() {
  return (
    <section id="categories" className="container-page py-16 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-emerald-brand-dark">Browse by profession</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-navy sm:text-3xl">Popular Categories</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
          From trades to retail to field sales, Local Bridge covers the professions that keep local economies running. Pick a category to see live openings.
        </p>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {PROFESSION_CATEGORIES.map((category) => {
          const Icon = ICONS[category.slug] ?? Users;
          return (
            <Link
              key={category.slug}
              href={`/jobs?category=${category.slug}`}
              className="group flex flex-col items-start gap-3 rounded-2xl border border-line bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-emerald-brand/40 hover:shadow-card"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-faint text-navy transition-colors group-hover:bg-emerald-brand-faint group-hover:text-emerald-brand-dark">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="text-sm font-medium text-navy">{category.label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
