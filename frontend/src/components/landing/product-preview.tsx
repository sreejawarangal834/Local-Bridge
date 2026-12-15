import { Badge } from '@/components/ui/badge';
import { MapPin, Clock, IndianRupee, Briefcase } from 'lucide-react';
import { SAMPLE_JOBS } from '@/lib/jobs';
import { formatSalary, timeAgo } from '@/lib/utils';

/**
 * A realistic preview of the Local Bridge job discovery interface, rendered
 * from the same sample data the jobs page uses (clearly labelled as demo).
 */
export function ProductPreview() {
  const jobs = SAMPLE_JOBS.slice(0, 3);
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-card">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <p className="text-sm font-semibold text-navy">Jobs near Hyderabad</p>
        <Badge tone="emerald">Sample preview</Badge>
      </div>
      <ul className="divide-y divide-line">
        {jobs.map((job) => (
          <li key={job.id} className="flex items-start justify-between gap-4 py-3.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-navy">{job.title}</p>
              <p className="mt-0.5 truncate text-xs text-ink-muted">{job.company}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" aria-hidden />
                  {job.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden />
                  {timeAgo(job.postedAt)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5" aria-hidden />
                  {job.employmentType}
                </span>
              </div>
            </div>
            <p className="whitespace-nowrap rounded-lg bg-emerald-brand-faint px-2.5 py-1 text-xs font-semibold text-emerald-brand-dark">
              {formatSalary(job.salaryMin, job.salaryMax)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
