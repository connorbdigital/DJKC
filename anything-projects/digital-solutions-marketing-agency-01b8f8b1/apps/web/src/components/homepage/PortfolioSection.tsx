// The previous showcase contained invented clients, testimonials, and metrics.
// Keep a truthful placeholder until approved, verifiable case studies are ready.
export default function PortfolioSection() {
  return (
    <section id="portfolio" className="bg-[#0F0F23] px-4 py-16 text-center text-white">
      <div className="mx-auto max-w-3xl">
        <p className="mb-3 text-sm font-semibold text-cyan-300">Our work</p>
        <h2 className="mb-4 text-3xl font-black">Client stories are being verified</h2>
        <p className="text-white/65">
          We will publish project details and outcomes only with client approval and evidence. In the meantime, explore our services or tell us what you need built.
        </p>
        <a href="/services" className="mt-6 inline-block font-semibold text-purple-300">Explore services</a>
      </div>
    </section>
  );
}
