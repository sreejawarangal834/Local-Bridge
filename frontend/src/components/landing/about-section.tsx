export function AboutSection() {
  return (
    <section id="about" className="border-t border-line bg-white">
      <div className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-brand-dark">About us</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
            Built for India skilled workforce
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">
            Local Bridge is a professional employment and networking platform for India unorganised and underserved workforce. We connect plumbers, electricians, carpenters, mechanics, painters, shop assistants, salespersons, medical representatives, and other professionals with the shop owners, contractors, and service businesses that need them.
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">
            We are starting in Telangana and the platform is designed to expand across India.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-cream p-6">
          <h3 className="text-base font-semibold text-navy">Our commitments</h3>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-muted">
            <li>Every skilled person deserves professional visibility and access to better opportunities.</li>
            <li>Employers get direct, structured access to verified local talent.</li>
            <li>No pay-to-appear schemes for workers; visibility is based on skill and relevance.</li>
            <li>Phone-first design with local language support.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
