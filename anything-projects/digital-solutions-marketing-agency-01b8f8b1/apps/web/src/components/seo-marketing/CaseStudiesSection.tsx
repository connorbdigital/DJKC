// @ts-nocheck
import { TrendingUp } from "lucide-react";

export default function CaseStudiesSection({ marketingResults }) {
  return (
    <section id="case-studies" className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Marketing Success
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Stories
            </span>
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            Real results from businesses that transformed their online presence
            with our marketing strategies
          </p>
        </div>

        <div className="space-y-12">
          {marketingResults.map((study, index) => (
            <div
              key={index}
              className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl overflow-hidden"
            >
              <div
                className={`grid lg:grid-cols-2 gap-8 ${
                  index % 2 === 1 ? "lg:grid-flow-col-dense" : ""
                }`}
              >
                <div className={`${index % 2 === 1 ? "lg:col-start-2" : ""}`}>
                  <img
                    src={study.image}
                    alt={study.client}
                    className="w-full h-64 lg:h-full object-cover"
                  />
                </div>
                <div
                  className={`p-8 ${
                    index % 2 === 1 ? "lg:col-start-1" : ""
                  }`}
                >
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-3 py-1 rounded-full text-sm font-semibold">
                      Success Story
                    </span>
                    <span className="text-white/60 text-sm">
                      {study.industry}
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold text-white mb-4">
                    {study.client}
                  </h3>

                  <div className="space-y-4 mb-6">
                    <div>
                      <h4 className="text-lg font-semibold text-white mb-2">
                        Challenge:
                      </h4>
                      <p className="text-white/80">{study.challenge}</p>
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-white mb-2">
                        Solution:
                      </h4>
                      <p className="text-white/80">{study.solution}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {study.results.map((result, i) => (
                      <div key={i} className="flex items-center space-x-2">
                        <TrendingUp
                          size={16}
                          className="text-green-400 shrink-0"
                        />
                        <span className="text-white/80 text-sm">{result}</span>
                      </div>
                    ))}
                  </div>

                  <blockquote className="border-l-4 border-[#9333EA] pl-4 italic text-white/80 mb-3">
                    "{study.testimonial}"
                  </blockquote>
                  <cite className="text-[#9333EA] font-medium">
                    — {study.author}
                  </cite>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
