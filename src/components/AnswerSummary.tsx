import { BOOKING_EMAIL, TIERS } from "../data";
import { Reveal } from "./Reveal";

/**
 * The short answer.
 *
 * Two audiences read this block and both want the same thing: the facts, in
 * prose, without scrolling past a hero. A person deciding whether to enquire,
 * and an answer engine deciding whether this page answers "who is DJ KC, what
 * does she play, where does she play, what does it cost, how do I book her".
 *
 * So it is a real paragraph first — the kind a model can lift as a passage and
 * cite — then a definition list of the same facts in table form, which is what
 * Google reads for its own result features and what a screen reader reads as
 * terms and definitions. Nothing here is in the JSON-LD but not on the page:
 * `index.html` points its `speakable` spec at `#answer-summary` because these
 * are the sentences worth reading aloud.
 */
export function AnswerSummary() {
  const club = TIERS[0].price;
  const live = TIERS[1].price;

  return (
    <section id="answer-summary" className="relative border-b border-white/5 bg-night-2/40 py-14 sm:py-16">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <Reveal>
          <h2 className="font-mono text-[11px] uppercase tracking-[0.35em] text-magenta">The short version</h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink sm:text-xl">
            DJ KC is a house DJ, live vocalist and producer from the North West of England, booked in to play{" "}
            <strong className="font-semibold">club nights, festival stages and private events</strong> — guest sets and
            takeovers rather than a nightly residency. She plays vocal house, tech house, Afro house and piano-led
            classics, and sings live over her own productions at peak time. Club sets start at{" "}
            <strong className="font-semibold">{club}</strong>; the DJ-and-live-vocal show starts at{" "}
            <strong className="font-semibold">{live}</strong>. Travel is included across the North West and quoted at
            cost everywhere else, and enquiries get a reply within 24 hours.
          </p>
        </Reveal>

        <Reveal delay={120}>
          <dl className="grid gap-x-8 gap-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-sm sm:grid-cols-2 lg:grid-cols-1">
            {[
              ["Plays", "Vocal house, tech house, Afro house, piano house, disco-tinged classics — plus her own records and private edits."],
              ["Booked for", "Club nights and takeovers, festivals, brand and corporate events, weddings and parties."],
              ["Based", "North West England. Travel included across the North West; quoted at cost elsewhere."],
              ["Fee", `Club sets from ${club}. DJ plus live vocals from ${live}. Festivals and takeovers quoted in 24 hours.`],
              ["Booking", "The form on this page, or email — a reply within 24 hours, usually the same day."],
            ].map(([term, detail]) => (
              <div key={term}>
                <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-dim">{term}</dt>
                <dd className="mt-1 leading-relaxed text-dim">{detail}</dd>
              </div>
            ))}
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-dim">Direct</dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${BOOKING_EMAIL}`}
                  className="font-semibold text-magenta underline-offset-4 hover:underline"
                >
                  {BOOKING_EMAIL}
                </a>
              </dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
