import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-linear-to-br from-black via-[#050510] to-[#050510] text-white flex flex-col items-center justify-center gap-6 p-6 text-center">
      <p className="text-[#C084FC] text-xs font-bold tracking-[0.2em] uppercase">
        Error 404
      </p>
      <h1 className="text-3xl sm:text-5xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
        That page isn&apos;t here
      </h1>
      <p className="text-white/70 max-w-md leading-relaxed">
        The address may have moved, or the link may be out of date. Try one of
        these instead — or call us and we&apos;ll point you the right way.
      </p>
      <nav className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] px-6 py-3 font-semibold text-white"
        >
          Home page
        </Link>
        <Link
          href="/services"
          className="rounded-full border border-white/20 px-6 py-3 font-semibold text-white/85"
        >
          Our services
        </Link>
        <Link
          href="/pricing"
          className="rounded-full border border-white/20 px-6 py-3 font-semibold text-white/85"
        >
          Pricing
        </Link>
        <Link
          href="/contact"
          className="rounded-full border border-white/20 px-6 py-3 font-semibold text-white/85"
        >
          Contact
        </Link>
      </nav>
      <p className="text-white/65 text-sm">
        Prefer to talk?{" "}
        <a href="tel:+447842630368" className="text-white/85 underline underline-offset-4">
          +44 7842 630368
        </a>{" "}
        or{" "}
        <a href="mailto:hello@sitebuildup.co.uk" className="text-white/85 underline underline-offset-4">
          hello@sitebuildup.co.uk
        </a>
      </p>
    </div>
  );
}
