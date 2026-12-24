// @ts-nocheck
export default function HeroSection() {
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 to-[#4F46E5]/5 pointer-events-none" />
      <div className="max-w-4xl mx-auto relative z-10 text-center">
        <p className="inline-flex rounded-full border border-[#9333EA]/30 bg-[#9333EA]/15 px-4 py-2 text-sm text-white/80">SEO & Digital Marketing</p>
        <h1 className="mt-6 text-4xl sm:text-6xl font-bold text-white">SEO and marketing services, clearly scoped</h1>
        <p className="mt-5 text-lg text-white/75">Explore the service catalogue, review included deliverables, and confirm the work and reporting cadence in a written proposal.</p>
        <a href="/pricing" className="mt-7 inline-flex rounded-xl bg-linear-to-r from-[#9333EA] to-[#4F46E5] px-7 py-3 font-semibold text-white">View catalogue pricing</a>
      </div>
    </section>
  );
}
