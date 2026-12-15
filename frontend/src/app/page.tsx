import Link from 'next/link';
import { Briefcase, UserPlus, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { HeroSearch } from '@/components/landing/hero-search';
import { ProductPreview } from '@/components/landing/product-preview';
import { CategoryGrid } from '@/components/landing/category-grid';
import { HowItWorks } from '@/components/landing/how-it-works';
import { WhyLocalBridge } from '@/components/landing/why-local-bridge';
import { FeaturedJobs } from '@/components/landing/featured-jobs';
import { EmployerCta } from '@/components/landing/employer-cta';
import { AboutSection } from '@/components/landing/about-section';

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="home">
        <section className="border-b border-line bg-gradient-to-b from-white to-cream">
          <div className="container-page grid gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-brand/25 bg-emerald-brand-faint px-3 py-1 text-xs font-semibold text-emerald-brand-dark">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-brand" aria-hidden />
                Now live in Telangana
              </p>
              <h1 className="text-balance mt-5 text-3xl font-semibold leading-tight tracking-tight text-navy sm:text-4xl lg:text-5xl">
                Your Skills Deserve Better Opportunities.
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-muted sm:text-base">
                Discover local jobs, showcase your skills, and connect with employers who value your work. Your next opportunity starts here.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/jobs">
                  <Button size="lg" className="w-full sm:w-auto">
                    <Briefcase className="h-4 w-4" aria-hidden />
                    Find Jobs
                  </Button>
                </Link>
                <Link href="/register?type=employer">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                    <UserPlus className="h-4 w-4" aria-hidden />
                    Hire Talent
                  </Button>
                </Link>
              </div>
              <HeroSearch />
            </div>
            <div className="space-y-4">
              <ProductPreview />
              <p className="text-xs text-ink-muted">
                Sample preview of the Local Bridge job discovery experience. Real listings appear once employers publish openings.
              </p>
            </div>
          </div>
        </section>

        <CategoryGrid />
        <HowItWorks />
        <WhyLocalBridge />
        <FeaturedJobs />
        <EmployerCta />
        <AboutSection />
      </main>
      <SiteFooter />
    </>
  );
}
