// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { ShieldCheck, Clock, FileText, CheckCircle } from "lucide-react";

// Honest commitments section — invented testimonials with stock photos were
// removed (fake reviews are banned under the DMCCA 2024). Real, verifiable
// client quotes will be added here once collected with permission.
export default function Testimonials() {
  const commitments = [
    {
      icon: ShieldCheck,
      title: "Fixed-price quotes",
      text: "What we quote is what you pay. No hourly billing, no scope-creep invoices.",
    },
    {
      icon: Clock,
      title: "Late-delivery protection",
      text: "Miss the agreed delivery date for reasons within our control and you get 10% of the fee back per week, up to 50%.",
    },
    {
      icon: FileText,
      title: "Cancel before launch, pay for work done",
      text: "One-off projects: cancel any time before launch and pay only for completed work. Monthly services: 30 days' notice, no lock-in.",
    },
  ];

  return (
    <section className="py-20 bg-[#050510]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            Why businesses{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
              choose us
            </span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Every commitment below is written into our terms — not just
            marketing copy.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {commitments.map((c, i) => (
            <div
              key={i}
              className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center hover:border-[#9333EA]/40 transition-colors"
            >
              <c.icon className="w-10 h-10 text-[#9333EA] mx-auto mb-4" />
              <h3 className="text-white font-semibold mb-2">{c.title}</h3>
              <p className="text-white/60 text-sm leading-relaxed">{c.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
