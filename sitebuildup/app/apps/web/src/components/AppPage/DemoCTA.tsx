// @ts-nocheck
export function DemoCTA() {
  return (
    <div className="mt-12 text-center">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
        <h3 className="text-2xl font-bold text-white mb-4">
          Ready to Get Started?
        </h3>
        <p className="text-white/70 mb-6">
          Create your account to access all features and start your digital
          transformation journey.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/account/signup"
            className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Create Free Account
          </a>
          <a
            href="/book-consultation"
            className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/20 transition-all duration-300"
          >
            Book Consultation
          </a>
        </div>
      </div>
    </div>
  );
}
