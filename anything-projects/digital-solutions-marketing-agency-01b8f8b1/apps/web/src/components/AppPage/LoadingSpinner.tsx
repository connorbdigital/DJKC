// @ts-nocheck
export function LoadingSpinner() {
  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-[#9333EA]/30 border-t-[#9333EA] rounded-full animate-spin"></div>
    </div>
  );
}
