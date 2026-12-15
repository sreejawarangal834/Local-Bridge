import type { ProfessionSlug } from './types';

export interface SampleJob {
  id: string;
  title: string;
  company: string;
  location: string;
  salaryMin: number;
  salaryMax: number;
  employmentType: 'Full-time' | 'Part-time' | 'Contract';
  experienceYears: number;
  postedAt: string;
  category: ProfessionSlug;
}

/**
 * Demo listings used only until real employers publish jobs on Local Bridge.
 * Every surface that renders these marks them clearly as sample data.
 */
export const SAMPLE_JOBS: SampleJob[] = [
  {
    id: 'sample-1',
    title: 'Senior Electrician',
    company: 'Sri Sai Electricals',
    location: 'Ameerpet, Hyderabad',
    salaryMin: 22000,
    salaryMax: 28000,
    employmentType: 'Full-time',
    experienceYears: 3,
    postedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    category: 'electrician',
  },
  {
    id: 'sample-2',
    title: 'Plumbing Technician',
    company: 'Metro Home Services',
    location: 'Kukatpally, Hyderabad',
    salaryMin: 18000,
    salaryMax: 24000,
    employmentType: 'Full-time',
    experienceYears: 2,
    postedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    category: 'plumber',
  },
  {
    id: 'sample-3',
    title: 'Carpenter (Interior Fit-outs)',
    company: 'Deccan Wood Works',
    location: 'Secunderabad, Hyderabad',
    salaryMin: 20000,
    salaryMax: 26000,
    employmentType: 'Contract',
    experienceYears: 4,
    postedAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    category: 'carpenter',
  },
  {
    id: 'sample-4',
    title: 'Two-Wheeler Mechanic',
    company: 'RideCare Motors',
    location: 'Dilsukhnagar, Hyderabad',
    salaryMin: 16000,
    salaryMax: 21000,
    employmentType: 'Full-time',
    experienceYears: 2,
    postedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    category: 'mechanic',
  },
  {
    id: 'sample-5',
    title: 'Field Sales Executive',
    company: 'Sri Venkateswara Traders',
    location: 'Warangal',
    salaryMin: 15000,
    salaryMax: 22000,
    employmentType: 'Full-time',
    experienceYears: 1,
    postedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    category: 'sales-executive',
  },
  {
    id: 'sample-6',
    title: 'Medical Representative',
    company: 'CarePlus Pharma Distribution',
    location: 'Banjara Hills, Hyderabad',
    salaryMin: 24000,
    salaryMax: 32000,
    employmentType: 'Full-time',
    experienceYears: 2,
    postedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    category: 'medical-representative',
  },
];

export function filterSampleJobs(jobs: SampleJob[], category?: string | null, query?: string | null, location?: string | null): SampleJob[] {
  return jobs.filter((job) => {
    if (category && job.category !== category) return false;
    if (query) {
      const haystack = `${job.title} ${job.company}`.toLowerCase();
      if (!haystack.includes(query.toLowerCase())) return false;
    }
    if (location) {
      const haystack = job.location.toLowerCase();
      if (!haystack.includes(location.toLowerCase())) return false;
    }
    return true;
  });
}
