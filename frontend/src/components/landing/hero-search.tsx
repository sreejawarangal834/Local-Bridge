'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Briefcase, MapPin, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');

  return (
    <form
      className="mt-8 flex flex-col gap-3 rounded-2xl border border-line bg-white p-3 shadow-card sm:flex-row"
      onSubmit={(event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        if (query.trim()) params.set('q', query.trim());
        if (location.trim()) params.set('location', location.trim());
        router.push(`/jobs?${params.toString()}`);
      }}
    >
      <div className="flex-1">
        <Label htmlFor="hero-query" className="sr-only">
          Search professions
        </Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <Input
            id="hero-query"
            placeholder="Search for electrician, plumber, sales executive..."
            className="pl-9"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>
      <div className="flex-1">
        <Label htmlFor="hero-location" className="sr-only">
          Location
        </Label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <Input
            id="hero-location"
            placeholder="Enter city or area"
            className="pl-9"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
          />
        </div>
      </div>
      <Button type="submit" size="lg" className="sm:w-auto">
        <Briefcase className="h-4 w-4" aria-hidden />
        Search Jobs
      </Button>
    </form>
  );
}
