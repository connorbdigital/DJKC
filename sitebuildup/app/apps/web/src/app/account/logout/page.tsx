// @ts-nocheck
"use client";
import useAuth from "@/utils/useAuth";

export default function LogoutPage() {
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut({
      callbackUrl: "/",
      redirect: true,
    });
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Glassmorphism container */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-linear-to-br from-[#9333EA] to-[#4F46E5] rounded-xl mb-4">
              <span className="text-white font-bold text-xl">DS</span>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Sign Out</h1>
            <p className="text-white/60">Are you sure you want to sign out?</p>
          </div>

          <button
            onClick={handleSignOut}
            className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 px-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:ring-offset-2 focus:ring-offset-transparent transition-all duration-200"
          >
            Sign Out
          </button>

          <div className="mt-6 text-center">
            <a
              href="/"
              className="text-white/60 hover:text-white transition-colors"
            >
              ← Back to Home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}