// @ts-nocheck
"use client";
export function HeroStyles() {
  return (
    <style jsx global>{`
      @keyframes float {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        25% { transform: translateY(-15px) rotate(1deg); }
        50% { transform: translateY(-25px) rotate(0deg); }
        75% { transform: translateY(-15px) rotate(-1deg); }
      }
      
      @keyframes float-slow {
        0%, 100% { transform: translateY(0px) translateX(0px) scale(1); }
        25% { transform: translateY(-20px) translateX(10px) scale(1.05); }
        50% { transform: translateY(-35px) translateX(-10px) scale(0.95); }
        75% { transform: translateY(-20px) translateX(5px) scale(1.02); }
      }
      
      @keyframes gradient {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
      
      @keyframes pulse-glow {
        0%, 100% { opacity: 0.4; transform: scale(1); }
        50% { opacity: 0.8; transform: scale(1.1); }
      }
      
      @keyframes shimmer {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
      }
      
      .animate-float {
        animation: float 8s ease-in-out infinite;
      }
      
      .animate-float-slow {
        animation: float-slow 12s ease-in-out infinite;
      }
      
      .animate-gradient {
        animation: gradient 4s ease-in-out infinite;
      }
      
      .animate-pulse-glow {
        animation: pulse-glow 3s ease-in-out infinite;
      }
      
      .bg-300% { background-size: 300% 300%; }
      .bg-pos-0 { background-position: 0% 50%; }
      
      /* Radial gradient utility */
      .bg-gradient-radial {
        background: radial-gradient(circle, var(--tw-gradient-stops));
      }
      
      /* Glass morphism utilities */
      .glass-card {
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.2);
      }
      
      .glass-card-strong {
        background: rgba(255, 255, 255, 0.15);
        backdrop-filter: blur(25px);
        border: 1px solid rgba(255, 255, 255, 0.3);
      }
      
      /* Delay utilities */
      .delay-500 { animation-delay: 0.5s; }
      .delay-1000 { animation-delay: 1s; }
      .delay-1500 { animation-delay: 1.5s; }
      .delay-2000 { animation-delay: 2s; }

      /* Mobile optimizations */
      @media (max-width: 640px) {
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-float-slow {
          animation: float-slow 8s ease-in-out infinite;
        }
      }
      
      /* Reduced motion support */
      @media (prefers-reduced-motion: reduce) {
        .animate-float,
        .animate-float-slow,
        .animate-gradient,
        .animate-pulse-glow {
          animation: none;
        }
      }
    `}</style>
  );
}
