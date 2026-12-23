// @ts-nocheck
"use client";

import { Shield, CheckCircle, Award, Clock } from "lucide-react";

export default function GuaranteeBadge({ variant = "default" }) {
  if (variant === "floating") {
    return (
      <div className="fixed bottom-24 left-6 z-[100] hidden lg:block">
        <div
          className="group relative rounded-2xl border-2 border-green-500/30 p-4 shadow-2xl cursor-pointer hover:scale-105 transition-all"
          style={{
            background:
              "linear-gradient(135deg, rgba(34,197,94,0.15), rgba(22,163,74,0.1))",
            backdropFilter: "blur(16px)",
          }}
        >
          <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-white" />
          </div>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center shrink-0">
              <Shield className="w-7 h-7 text-green-500" />
            </div>
            <div>
              <div className="font-black text-white text-lg leading-tight">
                30-Day
              </div>
              <div className="text-green-400 text-sm font-semibold">
                Money Back
              </div>
            </div>
          </div>

          {/* Tooltip on hover */}
          <div className="absolute left-0 bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-3 text-xs text-white/90 whitespace-nowrap shadow-xl">
              100% satisfaction guaranteed
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "inline") {
    return (
      <div className="flex items-center justify-center gap-6 flex-wrap text-white/70 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
            <Shield className="w-4 h-4 text-green-500" />
          </div>
          <span className="font-medium">30-Day Money-Back Guarantee</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
            <Award className="w-4 h-4 text-blue-500" />
          </div>
          <span className="font-medium">Fixed-price quotes, agreed upfront</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
            <Clock className="w-4 h-4 text-purple-500" />
          </div>
          <span className="font-medium">Delivery on Time, Every Time</span>
        </div>
      </div>
    );
  }

  // Default card variant
  return (
    <div
      className="relative rounded-2xl border-2 border-green-500/30 p-8 text-center overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, rgba(34,197,94,0.1), rgba(22,163,74,0.05))",
        backdropFilter: "blur(16px)",
      }}
    >
      {/* Glow effect */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(34,197,94,0.4), transparent 70%)",
        }}
      />

      <div className="relative z-10">
        <div className="w-20 h-20 rounded-2xl bg-green-500/20 flex items-center justify-center mx-auto mb-6">
          <Shield className="w-10 h-10 text-green-500" />
        </div>

        <h3 className="text-2xl font-black text-white mb-3">
          30-Day Money-Back Guarantee
        </h3>
        <p className="text-white/70 leading-relaxed max-w-md mx-auto mb-6">
          If you're not completely satisfied with the final deliverable, we'll
          refund you in full — no questions asked, no hard feelings.
        </p>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 border border-green-500/30">
          <CheckCircle className="w-4 h-4 text-green-500" />
          <span className="text-green-400 text-sm font-semibold">
            Risk-Free Promise
          </span>
        </div>
      </div>
    </div>
  );
}
