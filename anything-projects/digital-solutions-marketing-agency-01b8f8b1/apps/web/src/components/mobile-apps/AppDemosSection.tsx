// @ts-nocheck
"use client";

import { useState } from "react";
import { Smartphone, PlayCircle, CheckCircle } from "lucide-react";

export default function AppDemosSection({ appDemos }) {
  const [activeDemo, setActiveDemo] = useState("ecommerce");

  return (
    <section id="app-demos" className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            See Our Apps
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              In Action
            </span>
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            Explore interactive demos of apps we've built across different
            industries
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {Object.entries(appDemos).map(([key, demo]) => (
            <button
              key={key}
              onClick={() => setActiveDemo(key)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                activeDemo === key
                  ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                  : "backdrop-blur-xl bg-white/10 border border-white/20 text-white/80 hover:bg-white/20"
              }`}
            >
              {demo.name}
            </button>
          ))}
        </div>

        <div className="max-w-5xl mx-auto">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="text-2xl font-bold text-white mb-4">
                  {appDemos[activeDemo].name}
                </h3>
                <p className="text-white/80 mb-6 leading-relaxed">
                  {appDemos[activeDemo].description}
                </p>

                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-white mb-3">
                    Key Features:
                  </h4>
                  <ul className="space-y-2">
                    {appDemos[activeDemo].features.map((feature, index) => (
                      <li key={index} className="flex items-center space-x-3">
                        <CheckCircle
                          size={16}
                          className="text-green-400 shrink-0"
                        />
                        <span className="text-white/80">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 flex items-center space-x-2">
                  <PlayCircle size={18} />
                  <span>Try Interactive Demo</span>
                </button>
              </div>

              <div className="lg:text-center">
                <div className="inline-block bg-linear-to-br from-gray-800 to-gray-900 rounded-3xl p-4 shadow-2xl">
                  <div className="bg-black rounded-2xl w-64 h-96 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-12 h-1 bg-gray-600 rounded-full"></div>
                    <div className="text-white/60 text-center">
                      <Smartphone size={48} className="mx-auto mb-4" />
                      <div className="text-sm">Interactive Demo</div>
                      <div className="text-xs opacity-60">
                        {appDemos[activeDemo].name}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
