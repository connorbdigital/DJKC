// The proof panel, and the only one on the site.
//
// Each service page used to carry its own set of case studies: "MedHealth Clinic"
// cut admin costs by £48K a year, "Thompson Legal Services" handled three times the
// clients, "FitLife Pro" reached 50,000 downloads — seven sets of clients with
// quotes, star ratings and revenue figures, none of whom exist. The testimonials had
// names and job titles attached.
//
// That is not a copy problem. Since the Digital Markets, Competition and Consumers
// Act 2024, publishing a review nobody gave is a banned commercial practice in the
// UK, and the CMA can act on it without anyone having to show they lost money.
//
// So there is one panel, it renders nothing but the truth, and when a real case
// study exists it comes from `CASE_STUDIES` in `data/business.ts` — a named client
// who agreed, a URL that loads, and a metric with a date and a method on it.

import Link from "next/link";

export function ProofSection({
  service,
  className = "",
}: {
  /** The service this page sells, in the words the page uses. */
  service: string;
  className?: string;
}) {
  return (
    <section className={`py-16 px-4 sm:px-6 ${className}`}>
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-[#06B6D4] font-semibold text-sm uppercase tracking-wider mb-3">
          The work
        </p>
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
          Work we can point to
        </h2>
        <p className="text-white/70 text-lg leading-relaxed mb-4">
          We publish a case study when the client agrees to be named, the site is
          live, and the result was measured a way we can explain. That is a short
          list, and at the moment it has nothing published for {service}.
        </p>
        <p className="text-white/60 leading-relaxed mb-8">
          We would rather show you nothing here than a story we cannot evidence.
          What we can show is the work itself — the process, the build, the pages,
          and references from clients you can phone.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/book-consultation"
            className="bg-gradient-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
          >
            Book the free 30-minute call
          </Link>
          <Link
            href="/contact"
            className="bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/20 transition-colors"
          >
            Ask for references
          </Link>
        </div>
      </div>
    </section>
  );
}

export default ProofSection;
