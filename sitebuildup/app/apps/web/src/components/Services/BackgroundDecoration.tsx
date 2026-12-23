// @ts-nocheck
export function BackgroundDecoration() {
  return (
    <>
      <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 to-[#4F46E5]/5 pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#9333EA]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#4F46E5]/10 rounded-full blur-3xl pointer-events-none animate-pulse delay-1000" />
    </>
  );
}
