import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Building2, MapPin } from 'lucide-react';

/**
 * Explore Businesses is a Module 2 surface. For Module 1 we ship an honest
 * placeholder that explains what is coming, with no fake data presented as real.
 */
export const metadata = {
  title: 'Explore Businesses',
};

const SAMPLE_BUSINESSES = [
  { name: 'Sri Sai Electricals', category: 'Electrical Services', city: 'Hyderabad' },
  { name: 'Metro Home Services', category: 'Home Maintenance', city: 'Hyderabad' },
  { name: 'Deccan Wood Works', category: 'Interior Fit-outs', city: 'Secunderabad' },
];

export default function BusinessesPage() {
  return (
    <>
      <SiteHeader />
      <main className="container-page py-10 sm:py-14">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight text-navy sm:text-3xl">Explore Businesses</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">
            Verified local businesses hiring near you. Business directories and employer profiles arrive with the job posting module.
          </p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {SAMPLE_BUSINESSES.map((business) => (
            <Card key={business.name}>
              <CardContent className="space-y-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-faint text-navy">
                  <Building2 className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-navy">{business.name}</h2>
                  <p className="text-sm text-ink-muted">{business.category}</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="inline-flex items-center gap-1 text-sm text-ink-muted">
                    <MapPin className="h-4 w-4" aria-hidden />
                    {business.city}
                  </p>
                  <Badge tone="amber">Sample</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="mt-6 text-xs text-ink-muted">
          The listings above are sample entries for demonstration until businesses publish their profiles on Local Bridge.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
