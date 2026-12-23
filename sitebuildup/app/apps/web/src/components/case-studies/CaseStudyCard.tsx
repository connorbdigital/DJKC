// @ts-nocheck
"use client";
import { TrendingUp, ArrowRight, DollarSign, Users, Clock } from "lucide-react";

export default function CaseStudyCard({ study }) {
  return (
    <div className="bg-linear-to-br from-[#0a0a1e] to-[#1a1a3e] border border-white/10 rounded-2xl p-6 hover:border-[#9333EA]/50 transition-all group">
      {/* Client Info */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-black text-white mb-1">
            {study.clientName}
          </h3>
          <p className="text-white/60 text-sm">
            {study.industry} • {study.location}
          </p>
        </div>
        {study.logo && (
          <img
            src={study.logo}
            alt={study.clientName}
            className="w-16 h-16 rounded-lg object-cover"
          />
        )}
      </div>

      {/* Problem */}
      <div className="mb-4">
        <h4 className="text-red-400 font-semibold text-sm mb-2">
          ❌ The Challenge:
        </h4>
        <p className="text-white/80 text-sm">{study.problem}</p>
      </div>

      {/* Solution */}
      <div className="mb-4">
        <h4 className="text-blue-400 font-semibold text-sm mb-2">
          ✅ Our Solution:
        </h4>
        <p className="text-white/80 text-sm">{study.solution}</p>
      </div>

      {/* Results */}
      <div className="bg-linear-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-4 mb-4">
        <h4 className="text-green-400 font-semibold text-sm mb-3">
          🎯 Results:
        </h4>
        <div className="grid grid-cols-2 gap-3">
          {study.results.map((result, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <TrendingUp
                size={16}
                className="text-green-400 shrink-0 mt-0.5"
              />
              <div>
                <div className="text-white font-bold text-lg">
                  {result.metric}
                </div>
                <div className="text-white/60 text-xs">{result.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonial */}
      {study.testimonial && (
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-4">
          <p className="text-white/90 italic text-sm mb-2">
            "{study.testimonial.quote}"
          </p>
          <p className="text-white/60 text-xs">
            — {study.testimonial.name}, {study.testimonial.title}
          </p>
        </div>
      )}

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {study.tags.map((tag, idx) => (
          <span
            key={idx}
            className="bg-[#9333EA]/20 border border-[#9333EA]/30 text-[#9333EA] text-xs px-3 py-1 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* CTA */}
      <a
        href={`/portfolio/${study.slug}`}
        className="flex items-center justify-between bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3 transition-all group-hover:border-[#9333EA]/50"
      >
        <span className="text-white font-semibold text-sm">
          View Full Case Study
        </span>
        <ArrowRight
          size={18}
          className="text-white/60 group-hover:translate-x-1 transition-transform"
        />
      </a>
    </div>
  );
}
