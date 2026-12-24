// @ts-nocheck
"use client";
import { useState } from "react";
import { ArrowRight, Clock, DollarSign, TrendingUp, Star } from "lucide-react";
import { caseStudies } from "@/app/services/business-automation/data";

export default function CaseStudiesSection() {
  const [selectedStudy, setSelectedStudy] = useState(0);
  const study = caseStudies[selectedStudy];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
            Success Stories &
            <span className="block bg-linear-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
              Real Results
            </span>
          </h2>
        </div>

        {/* Case Study Selector */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {caseStudies.map((study, index) => (
            <button
              key={index}
              onClick={() => setSelectedStudy(index)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                selectedStudy === index
                  ? "bg-linear-to-r from-indigo-600 to-blue-600 text-white shadow-lg"
                  : "bg-white/10 backdrop-blur-xl border border-white/20 text-white/80 hover:bg-white/20"
              }`}
            >
              {study.client}
            </button>
          ))}
        </div>

        {/* Selected Case Study */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-0">
            <div className="p-8 lg:p-12">
              <div className="flex items-center space-x-3 mb-6">
                <div className="px-3 py-1 bg-linear-to-r from-indigo-600 to-blue-600 rounded-full text-white text-sm font-medium">
                  {study.industry}
                </div>
              </div>

              <h3 className="text-2xl lg:text-3xl font-bold text-white mb-4">
                {study.client}
              </h3>

              <div className="space-y-6">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-3">Challenge</h4>
                  <p className="text-white/70">{study.challenge}</p>
                </div>

                <div>
                  <h4 className="text-lg font-semibold text-white mb-3">Solution</h4>
                  <p className="text-white/70">{study.solution}</p>
                </div>

                <div>
                  <h4 className="text-lg font-semibold text-white mb-3">Results</h4>
                  <ul className="space-y-2">
                    {study.results.map((result, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <TrendingUp size={16} className="text-green-400 mt-0.5 shrink-0" />
                        <span className="text-white/80 text-sm">{result}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 p-6 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl">
                <blockquote className="text-white/90 italic mb-4">
                  "{study.testimonial}"
                </blockquote>
                <cite className="text-white/70 text-sm font-medium">
                  — {study.author}
                </cite>
              </div>
            </div>

            <div className="relative">
              <img
                src={study.image}
                alt={study.client}
                className="w-full h-full object-cover lg:min-h-[600px]"
              />
              
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent flex items-end p-8">
                <div className="grid grid-cols-2 gap-4 w-full">
                  {Object.entries(study.metrics).map(([key, value]) => (
                    <div key={key} className="text-center">
                      <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
                        {value}
                      </div>
                      <div className="text-white/70 text-sm capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}