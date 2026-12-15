import Link from 'next/link';
import { Building2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function EmployerCta() {
  return (
    <section className="container-page py-16 sm:py-20">
      <div className="rounded-2xl bg-navy px-6 py-12 text-center sm:px-12">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-white">
          <Building2 className="h-6 w-6" aria-hidden />
        </span>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Looking for the Right People?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-white/75">
          Find skilled professionals in your area and grow your business with the right talent.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/register?type=employer">
            <Button size="lg">Post a Job</Button>
          </Link>
          <Link href="/businesses">
            <Button size="lg" variant="secondary" className="border-white/20 bg-transparent text-white hover:bg-white/10">
              Explore Businesses
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
