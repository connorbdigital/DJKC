// @ts-nocheck
"use client";
import { useEffect, useState } from "react";

/**
 * ADVANCED THEME SYSTEM
 *
 * Features:
 * - Dynamic gradients
 * - Glassmorphism effects
 * - Particle animations
 * - Smooth color transitions
 * - Interactive hover effects
 */

export function AdvancedTheme({ children }) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: e.clientX,
        y: e.clientY,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="relative">
      {/* Dynamic Background Layer */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        {/* Animated Gradient Mesh */}
        <div className="absolute inset-0 bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
          {/* Mesh Pattern */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `
                linear-gradient(rgba(147, 51, 234, 0.3) 1px, transparent 1px),
                linear-gradient(90deg, rgba(147, 51, 234, 0.3) 1px, transparent 1px)
              `,
              backgroundSize: "80px 80px",
            }}
          />

          {/* Dynamic Gradient Orbs */}
          <div
            className="absolute w-[600px] h-[600px] rounded-full blur-[120px] opacity-30 animate-pulse"
            style={{
              background:
                "radial-gradient(circle, rgba(147, 51, 234, 0.4) 0%, transparent 70%)",
              left: `${mousePosition.x / 20}px`,
              top: `${mousePosition.y / 20}px`,
              transition: "all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            }}
          />

          <div
            className="absolute w-[500px] h-[500px] rounded-full blur-[100px] opacity-25"
            style={{
              background:
                "radial-gradient(circle, rgba(79, 70, 229, 0.4) 0%, transparent 70%)",
              right: `${mousePosition.x / 30}px`,
              top: `${mousePosition.y / 30 + 200}px`,
              transition: "all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            }}
          />

          <div
            className="absolute w-[400px] h-[400px] rounded-full blur-[90px] opacity-20"
            style={{
              background:
                "radial-gradient(circle, rgba(6, 182, 212, 0.3) 0%, transparent 70%)",
              left: `${mousePosition.x / 40 + 100}px`,
              bottom: `${mousePosition.y / 40}px`,
              transition: "all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            }}
          />
        </div>

        {/* Floating Particles */}
        <FloatingParticles count={20} />
      </div>

      {/* Content Layer with Glassmorphism */}
      <div className="relative z-10">{children}</div>

      {/* Global Advanced Styles */}
      <style jsx global>{`
        /* Glassmorphism utility classes */
        .glass-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow:
            0 8px 32px rgba(0, 0, 0, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.1);
        }

        .glass-card-strong {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(30px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow:
            0 12px 40px rgba(0, 0, 0, 0.2),
            inset 0 1px 0 rgba(255, 255, 255, 0.2);
        }

        /* Advanced Gradient Text */
        .gradient-text-premium {
          background: linear-gradient(
            135deg,
            #9333ea 0%,
            #4f46e5 25%,
            #06b6d4 50%,
            #9333ea 75%,
            #4f46e5 100%
          );
          background-size: 200% 200%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradientShift 8s ease infinite;
        }

        @keyframes gradientShift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        /* Glow effects */
        .glow-purple {
          box-shadow:
            0 0 20px rgba(147, 51, 234, 0.3),
            0 0 40px rgba(147, 51, 234, 0.2),
            0 0 60px rgba(147, 51, 234, 0.1);
        }

        .glow-blue {
          box-shadow:
            0 0 20px rgba(79, 70, 229, 0.3),
            0 0 40px rgba(79, 70, 229, 0.2),
            0 0 60px rgba(79, 70, 229, 0.1);
        }

        .glow-cyan {
          box-shadow:
            0 0 20px rgba(6, 182, 212, 0.3),
            0 0 40px rgba(6, 182, 212, 0.2),
            0 0 60px rgba(6, 182, 212, 0.1);
        }

        /* Shimmer effect */
        .shimmer {
          position: relative;
          overflow: hidden;
        }

        .shimmer::after {
          content: "";
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.1),
            transparent
          );
          animation: shimmer 3s infinite;
        }

        @keyframes shimmer {
          100% {
            left: 100%;
          }
        }

        /* Smooth scroll */
        html {
          scroll-behavior: smooth;
        }

        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 12px;
        }

        ::-webkit-scrollbar-track {
          background: #0f0f25;
        }

        ::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #9333ea, #4f46e5);
          border-radius: 6px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #7c3aed, #3730a3);
        }
      `}</style>
    </div>
  );
}

function FloatingParticles({ count = 20 }) {
  const particles = Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 2,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 5,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute rounded-full"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            background: `radial-gradient(circle, rgba(147, 51, 234, 0.6), rgba(79, 70, 229, 0.3))`,
            animation: `float ${particle.duration}s ease-in-out infinite ${particle.delay}s`,
            filter: "blur(1px)",
          }}
        />
      ))}

      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0) translateX(0);
            opacity: 0.3;
          }
          25% {
            transform: translateY(-20px) translateX(10px);
            opacity: 0.6;
          }
          50% {
            transform: translateY(-40px) translateX(-10px);
            opacity: 0.3;
          }
          75% {
            transform: translateY(-20px) translateX(5px);
            opacity: 0.6;
          }
        }
      `}</style>
    </div>
  );
}
