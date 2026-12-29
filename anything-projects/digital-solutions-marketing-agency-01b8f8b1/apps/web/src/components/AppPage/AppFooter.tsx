// @ts-nocheck
export function AppFooter() {
  return (
    <div className="mt-8 sm:mt-12 text-center">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl sm:rounded-2xl p-4 sm:p-6">
        <p className="text-white/70 mb-4 text-sm sm:text-base">
          Need help or have questions about your projects?
        </p>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <a
            href="/book-consultation"
            className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-3 sm:px-6 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 text-sm sm:text-base"
          >
            Book Consultation
          </a>
          <a
            href="/contact"
            className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-4 py-3 sm:px-6 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200 text-sm sm:text-base"
          >
            Contact Support
          </a>
        </div>
      </div>
    </div>
  );
}
