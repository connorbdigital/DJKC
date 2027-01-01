// @ts-nocheck
"use client";

import { BUSINESS, GUIDE_COUNT } from "@/data/business";

// Named tech stack — real tools we use. AI engines and buyers both look for
// these names; invented client logos were removed (DMCCA risk).
const CLIENT_LOGOS = [
  { name: "React", initial: "R", color: "from-cyan-500 to-blue-500" },
  { name: "Next.js", initial: "N", color: "from-white to-gray-400" },
  { name: "React Native", initial: "RN", color: "from-blue-500 to-indigo-500" },
  { name: "Stripe", initial: "S", color: "from-indigo-500 to-violet-500" },
  { name: "OpenAI", initial: "O", color: "from-emerald-500 to-teal-500" },
  { name: "n8n", initial: "n8", color: "from-pink-500 to-rose-500" },
  { name: "Zapier", initial: "Z", color: "from-orange-500 to-amber-500" },
  { name: "PostgreSQL", initial: "P", color: "from-blue-600 to-sky-500" },
];

/* No review numbers: Google 4.9 / Trustpilot 4.8 / Clutch 5.0 stood here as
   dead data. They were never sourced, and dead proof data is how it comes
   back. See REVIEWS in data/business.ts — no link, no number. */

/**
 * The stack strip. It used to be a scrolling marquee (clipped at both edges
 * on every viewport, half-reading by design) followed by a second stats-card
 * row that duplicated the hero's proof panel — with different numbers:
 * "6 core services" under a hero that says 15. The marquee is now a calm
 * wrapping row, and the facts that were unique to the old cards survive as
 * one line of text under it. The hero panel above already carries the rest.
 */
export default function ClientLogosSection() {
  return (
    <section className="border-b border-white/5 px-4 py-12 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <p className="mb-7 text-center text-xs font-semibold uppercase tracking-widest text-white/40">
          Technology we use to build fast, reliable products
        </p>

        <ul className="flex flex-wrap items-center justify-center gap-2.5" aria-label="Technology stack">
          {CLIENT_LOGOS.map((client) => (
            <li
              key={client.name}
              className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] py-2 pl-2.5 pr-4 transition-colors hover:border-white/20 hover:bg-white/[0.06]"
            >
              <span
                aria-hidden="true"
                className={`flex h-6 w-6 items-center justify-center rounded-md bg-linear-to-br text-[11px] font-black text-white ${client.color}`}
              >
                {client.initial}
              </span>
              <span className="text-sm font-medium text-white/70">{client.name}</span>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-center text-sm text-white/45">
          Founded {BUSINESS.foundedYear} · {GUIDE_COUNT} free guides published
        </p>
      </div>
    </section>
  );
}
