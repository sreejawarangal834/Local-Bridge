'use client';

import { useMemo, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search, MapPin, Briefcase, Clock, IndianRupee, SlidersHorizontal, X } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { PROFESSION_CATEGORIES, JOB_EMPLOYMENT_TYPES } from '@/lib/types';
import { formatSalary, timeAgo, cn } from '@/lib/utils';
import { usePublicJobs } from '@/lib/jobs-api';
import type { Job } from '@/lib/types';

function JobCard({ job }: { job: Job }) {
  return (
    <Link href={`/jobs/${job.id}`} className="block h-full">
      <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-navy/20 hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-navy">{job.title}</h2>
            <p className="mt-0.5 truncate text-sm text-ink-muted">
              {job.businessProfile.businessName ?? 'Employer'}
            </p>
          </div>
          <Badge tone="neutral">{job.vacancies} {job.vacancies === 1 ? 'vacancy' : 'vacancies'}</Badge>
        </div>
        <dl className="mt-4 flex-1 space-y-2 text-sm text-ink-muted">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden />
            <dd className="truncate">{[job.area, job.city, job.state].filter(Boolean).join(', ')}</dd>
          </div>
          {(job.salaryMin || job.salaryMax) && (
            <div className="flex items-center gap-2">
              <IndianRupee className="h-4 w-4 shrink-0 text-emerald-brand-dark" aria-hidden />
              <dd className="font-medium text-emerald-brand-dark">
                {formatSalary(job.salaryMin ?? 0, job.salaryMax ?? 0)}/mo
              </dd>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 shrink-0" aria-hidden />
            <dd>
              {job.employmentType}
              {job.experienceRequired !== null ? ` · ${job.experienceRequired}+ yrs` : ''}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0" aria-hidden />
            <dd>Posted {job.publishedAt ? timeAgo(job.publishedAt) : timeAgo(job.createdAt)}</dd>
          </div>
        </dl>
      </article>
    </Link>
  );
}

function JobsPageInner() {
  const params = useSearchParams();

  const [query, setQuery] = useState(params.get('q') ?? '');
  const [city, setCity] = useState(params.get('location') ?? '');
  const [category, setCategory] = useState(params.get('category') ?? '');
  const [employmentType, setEmploymentType] = useState('');
  const [experienceMax, setExperienceMax] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const queryParams = useMemo(() => ({
    ...(query ? { q: query } : {}),
    ...(city ? { city } : {}),
    ...(category ? { category } : {}),
    ...(employmentType ? { employmentType } : {}),
    ...(experienceMax ? { experienceMax } : {}),
    sort,
    page,
    limit: 12,
  }), [query, city, category, employmentType, experienceMax, sort, page]);

  const { data, isLoading, isError } = usePublicJobs(queryParams);

  const jobs = data?.jobs ?? [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(query || city || category || employmentType || experienceMax);

  const clearFilters = () => {
    setQuery(''); setCity(''); setCategory('');
    setEmploymentType(''); setExperienceMax('');
    setPage(1);
  };

  return (
    <>
      <SiteHeader />
      <main className="container-page py-10 sm:py-14">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-navy sm:text-3xl">Find Jobs</h1>
            <p className="mt-2 text-[15px] text-ink-muted">
              Browse live openings from local employers across Telangana.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFiltersOpen((p) => !p)}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium text-navy hover:bg-navy-faint"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden />
            Filters
            {hasFilters && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-navy text-[10px] text-white">
                {[query, city, category, employmentType, experienceMax].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {/* Search bar */}
        <div className="mt-5 grid gap-3 rounded-2xl border border-line bg-white p-3 shadow-card sm:grid-cols-[1fr_1fr_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
            <Input
              placeholder="Role, skill, or profession"
              className="pl-9"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              aria-label="Search jobs"
            />
          </div>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
            <Input
              placeholder="City or area"
              className="pl-9"
              value={city}
              onChange={(e) => { setCity(e.target.value); setPage(1); }}
              aria-label="Filter by city"
            />
          </div>
          {hasFilters && (
            <Button variant="ghost" onClick={clearFilters} size="sm" className="whitespace-nowrap">
              <X className="h-4 w-4" aria-hidden />
              Clear
            </Button>
          )}
        </div>

        {/* Advanced filters */}
        {filtersOpen && (
          <div className="mt-3 grid gap-3 rounded-2xl border border-line bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Label htmlFor="f-category" className="mb-1.5 block">Category</Label>
              <Select id="f-category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
                <option value="">All categories</option>
                {PROFESSION_CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>{cat.label}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="f-emp-type" className="mb-1.5 block">Employment type</Label>
              <Select id="f-emp-type" value={employmentType} onChange={(e) => { setEmploymentType(e.target.value); setPage(1); }}>
                <option value="">All types</option>
                {JOB_EMPLOYMENT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="f-exp" className="mb-1.5 block">Max experience (yrs)</Label>
              <Input
                id="f-exp"
                type="number"
                min={0}
                max={40}
                placeholder="Any"
                value={experienceMax}
                onChange={(e) => { setExperienceMax(e.target.value); setPage(1); }}
              />
            </div>
            <div>
              <Label htmlFor="f-sort" className="mb-1.5 block">Sort by</Label>
              <Select id="f-sort" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="salary_high">Salary: high to low</option>
                <option value="salary_low">Salary: low to high</option>
              </Select>
            </div>
          </div>
        )}

        {/* Category chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { setCategory(''); setPage(1); }}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
              !category ? 'border-navy bg-navy text-white' : 'border-line bg-white text-ink-muted hover:border-navy/40 hover:text-navy',
            )}
          >
            All professions
          </button>
          {PROFESSION_CATEGORIES.slice(0, 8).map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => { setCategory(cat.slug); setPage(1); }}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                category === cat.slug ? 'border-navy bg-navy text-white' : 'border-line bg-white text-ink-muted hover:border-navy/40 hover:text-navy',
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Result count */}
        <p className="mt-6 text-sm text-ink-muted">
          {isLoading ? 'Loading...' : (
            pagination ? `${pagination.total} ${pagination.total === 1 ? 'job' : 'jobs'} found` : 'No results'
          )}
        </p>

        {/* Grid */}
        {isLoading ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 animate-pulse rounded-2xl bg-navy-faint" aria-hidden />
            ))}
          </div>
        ) : isError ? (
          <div className="mt-6 rounded-2xl border border-line bg-white p-10 text-center">
            <p className="text-sm text-red-600">Could not load jobs. Please try again.</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-10 text-center">
            <Briefcase className="mx-auto h-8 w-8 text-ink-muted/60" aria-hidden />
            <p className="mt-3 text-sm font-semibold text-navy">No matching jobs found</p>
            <p className="mt-1 text-sm text-ink-muted">
              {hasFilters ? 'Try clearing some filters.' : 'No jobs have been published yet. Check back soon.'}
            </p>
            {hasFilters && (
              <Button variant="secondary" size="sm" className="mt-4" onClick={clearFilters}>
                Clear all filters
              </Button>
            )}
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <li key={job.id}><JobCard job={job} /></li>
            ))}
          </ul>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="text-sm text-ink-muted">Page {page} of {pagination.totalPages}</span>
            <Button
              variant="secondary"
              size="sm"
              disabled={!pagination.hasMore}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={null}>
      <JobsPageInner />
    </Suspense>
  );
}
