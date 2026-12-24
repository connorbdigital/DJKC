// @ts-nocheck
"use client";
import React from "react";
import { CheckCircle } from "lucide-react";

export function ServicesOverview({
  aiServices,
  selectedService,
  setSelectedService,
}) {
  const service = aiServices[selectedService];

  return (
    <section className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Complete AI
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Implementation Services
            </span>
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            From intelligent chatbots to predictive analytics - we implement AI
            solutions that drive real business results
          </p>
        </div>

        {/* Service Selector */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {Object.entries(aiServices).map(([key, service]) => {
            const Icon = service.icon;
            return (
              <button
                key={key}
                onClick={() => setSelectedService(key)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                  selectedService === key
                    ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                    : "backdrop-blur-xl bg-white/10 border border-white/20 text-white/80 hover:bg-white/20"
                }`}
              >
                <Icon size={20} />
                <span className="hidden sm:inline">{service.name}</span>
                <span className="sm:hidden">{service.name.split(" ")[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Service Details */}
        <div className="max-w-4xl mx-auto">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center mx-auto mb-4">
                {React.createElement(service.icon, {
                  size: 32,
                  className: "text-white",
                })}
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                {service.name}
              </h3>
              <div className="text-3xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-2">
                See catalogue pricing below
              </div>
              <p className="text-white/80">{service.description}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-lg font-semibold text-white mb-4">
                  AI Capabilities:
                </h4>
                <ul className="space-y-3">
                  {service.features.map((feature, index) => (
                    <li key={index} className="flex items-start space-x-3">
                      <CheckCircle
                        size={16}
                        className="text-green-400 shrink-0 mt-1"
                      />
                      <span className="text-white/80">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-6">
                <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-white mb-3">
                    Implementation Benefits:
                  </h4>
                  <div className="space-y-4">
                    {service.benefits.map((benefit, index) => {
                      const Icon = benefit.icon;
                      return (
                        <div
                          key={index}
                          className="flex items-center space-x-3"
                        >
                          <Icon size={16} className="text-[#9333EA]" />
                          <span className="text-white/80 text-sm">
                            {benefit.text}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200">
                  Implement {service.name}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
