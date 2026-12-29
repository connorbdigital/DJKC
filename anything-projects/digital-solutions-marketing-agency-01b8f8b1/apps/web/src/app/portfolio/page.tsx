import Header from "@/components/Header";
import Footer from "@/components/Footer";

const examples = [
  {
    title: "Small-business website",
    label: "Illustrative demo concept — not a client project",
    scope: ["Responsive page structure", "Contact and enquiry flow", "SEO-ready page metadata", "Content handover checklist"],
  },
  {
    title: "Lead-management workflow",
    label: "Illustrative demo concept — not a client project",
    scope: ["Capture an enquiry", "Route it into a CRM stage", "Prepare a follow-up draft for review", "Record status changes"],
  },
  {
    title: "Online-store setup",
    label: "Illustrative demo concept — not a client project",
    scope: ["Product catalogue structure", "Checkout and payment setup", "Shipping and order notifications", "Store-owner handover"],
  },
];

export default function PortfolioPage() {
  return (
    <div className="min-h-screen bg-[#070714] text-white">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-28">
        <header className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-sm font-semibold text-purple-300">Examples and process</p>
          <h1 className="mb-5 text-4xl font-black">Illustrative project concepts</h1>
          <p className="text-white/65">These examples show possible deliverables and workflows. They are demonstrations, not completed client work, and make no claims about client results. Client stories will only be added with permission and verifiable details.</p>
        </header>

        <section aria-label="Illustrative demos" className="mt-12 grid gap-5 md:grid-cols-3">
          {examples.map((example) => (
            <article key={example.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-cyan-300">{example.label}</p>
              <h2 className="mt-3 text-xl font-bold">{example.title}</h2>
              <ul className="mt-4 space-y-2 text-sm text-white/70">
                {example.scope.map((item) => <li key={item}>• {item}</li>)}
              </ul>
            </article>
          ))}
        </section>

        <section aria-labelledby="process-title" className="mx-auto mt-14 max-w-4xl rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
          <h2 id="process-title" className="text-2xl font-bold">How a project is scoped and delivered</h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              ["1. Discovery", "Clarify your goals, users, current tools and constraints."],
              ["2. Written scope", "Agree deliverables, exclusions, timing, price and payment terms before work starts."],
              ["3. Build and review", "Work through agreed milestones and review points; changes are scoped before extra work."],
              ["4. Test and hand over", "Check the agreed requirements, provide access and documentation, and explain any ongoing costs."],
            ].map(([title, description]) => (
              <li key={title} className="rounded-xl bg-black/20 p-4">
                <h3 className="font-semibold text-white">{title}</h3>
                <p className="mt-1 text-sm text-white/65">{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-10 text-center">
          <a href="/book-consultation" className="inline-flex rounded-xl bg-purple-600 px-6 py-3 font-semibold hover:bg-purple-500">Discuss your project</a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
