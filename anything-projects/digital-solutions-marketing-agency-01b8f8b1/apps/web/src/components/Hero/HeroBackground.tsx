// @ts-nocheck
export function HeroBackground() {
  return (
    <div className="absolute inset-0 z-0">
      {/* Primary professional gradient background */}
      <div className="absolute inset-0 bg-linear-to-br from-[#0a0a1e] via-[#1a1a3e] to-[#1a1245]"></div>

      {/* Subtle professional overlay */}
      <div className="absolute inset-0 bg-linear-to-tr from-[#9333EA]/8 via-[#4F46E5]/4 to-[#06B6D4]/6"></div>

      {/* Professional geometric pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(30deg, rgba(255,255,255,0.1) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.1) 87.5%, rgba(255,255,255,0.1)),
            linear-gradient(150deg, rgba(255,255,255,0.1) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.1) 87.5%, rgba(255,255,255,0.1)),
            linear-gradient(30deg, rgba(255,255,255,0.1) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.1) 87.5%, rgba(255,255,255,0.1)),
            linear-gradient(150deg, rgba(255,255,255,0.1) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.1) 87.5%, rgba(255,255,255,0.1))`,
          backgroundSize: "80px 140px, 80px 140px, 80px 140px, 80px 140px",
          backgroundPosition: "0 0, 0 0, 40px 70px, 40px 70px",
        }}
      ></div>

      {/* Sophisticated light accents */}
      <div className="absolute top-[15%] left-[10%] w-[600px] h-[600px] bg-gradient-radial from-[#9333EA]/15 via-[#9333EA]/5 to-transparent rounded-full blur-3xl"></div>
      <div className="absolute bottom-[20%] right-[15%] w-[500px] h-[500px] bg-gradient-radial from-[#4F46E5]/12 via-[#4F46E5]/4 to-transparent rounded-full blur-3xl"></div>
      <div className="absolute top-[30%] right-[5%] w-[350px] h-[350px] bg-gradient-radial from-[#06B6D4]/10 via-[#06B6D4]/3 to-transparent rounded-full blur-3xl"></div>

      {/* Professional grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      ></div>

      {/* Subtle depth lines */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `
            linear-gradient(45deg, transparent 35%, rgba(255,255,255,0.1) 50%, transparent 65%),
            linear-gradient(-45deg, transparent 35%, rgba(255,255,255,0.1) 50%, transparent 65%)`,
          backgroundSize: "200px 200px, 200px 200px",
        }}
      ></div>

      {/* Professional vignette */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-black/10"></div>
    </div>
  );
}
