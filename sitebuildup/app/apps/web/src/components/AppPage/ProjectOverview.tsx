// @ts-nocheck
export function ProjectOverview() {
  /* Honest empty state. The three projects with progress bars that stood here
     ("Website rebuild 95%", "Mobile app build 78%", "AI Dashboard 45%") were
     demo data inside a signed-in dashboard. Until a real project exists on the
     account, the panel says so instead of performing progress. */
  return (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl sm:rounded-2xl p-4 sm:p-6">
      <h3 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6">
        Active Projects
      </h3>
      <div className="p-3 sm:p-4 bg-white/5 rounded-lg">
        <p className="text-white/70 text-xs sm:text-sm mb-2">
          No active projects yet. When a project is created on this account, its
          real status will appear here.
        </p>
        <a
          href="/book-consultation"
          className="text-[#C084FC] text-xs sm:text-sm font-medium hover:text-white transition-colors"
        >
          Start with a free 30-minute call →
        </a>
      </div>
    </div>
  );
}
