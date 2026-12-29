// @ts-nocheck
"use client";
import { useState } from "react";
import { mobileServices } from "@/app/services/mobile-apps/data";

export default function ServicesOverview() {
  const [selectedService, setSelectedService] = useState("native");

  const service = mobileServices[selectedService];
  const ServiceIcon = service.icon;

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
            Mobile App Development
            <span className="block bg-linear-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Services
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto">
            From native iOS and Android apps to cross-platform solutions, 
            we build mobile applications that users love and businesses rely on.
          </p>
        </div>

        {/* Service Selector */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {Object.entries(mobileServices).map(([key, serviceItem]) => {
            const Icon = serviceItem.icon;
            return (
              <button
                key={key}
                onClick={() => setSelectedService(key)}
                className={`group flex items-center space-x-3 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  selectedService === key
                    ? "bg-linear-to-r from-purple-600 to-blue-600 text-white shadow-lg"
                    : "bg-white/10 backdrop-blur-xl border border-white/20 text-white/80 hover:bg-white/20"
                }`}
              >
                <Icon size={20} />
                <span className="text-sm sm:text-base">{serviceItem.name}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Service Details */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 lg:p-12">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-16 h-16 bg-linear-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <ServiceIcon size={32} className="text-white" />
                </div>
                <div>
                  <h3 className="text-2xl lg:text-3xl font-bold text-white mb-2">
                    {service.name}
                  </h3>
                  <div className="text-2xl font-bold text-purple-400">
                    {service.price}
                  </div>
                </div>
              </div>

              <p className="text-white/80 text-lg mb-8 leading-relaxed">
                {service.description}
              </p>

              {/* Benefits */}
              <div className="space-y-4 mb-8">
                {service.benefits.map((benefit, index) => {
                  const BenefitIcon = benefit.icon;
                  return (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-linear-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center shrink-0">
                        <BenefitIcon size={16} className="text-white" />
                      </div>
                      <span className="text-white/90">{benefit.text}</span>
                    </div>
                  );
                })}
              </div>

              <button className="bg-linear-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all duration-200">
                Get Started
              </button>
            </div>

            <div>
              <h4 className="text-xl font-semibold text-white mb-6">What's Included:</h4>
              <div className="space-y-4">
                {service.features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-linear-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                    <span className="text-white/80">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Process Overview */}
        <div className="mt-20">
          <h3 className="text-2xl sm:text-3xl font-bold text-white text-center mb-12">
            Our App Development Process
          </h3>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { 
                step: "01", 
                title: "Discovery & Planning", 
                description: "We analyze your requirements and create a detailed app strategy"
              },
              { 
                step: "02", 
                title: "Design & Prototyping", 
                description: "User-focused design and interactive prototypes for validation"
              },
              { 
                step: "03", 
                title: "Development & Testing", 
                description: "Agile development with continuous testing and quality assurance"
              },
              { 
                step: "04", 
                title: "Launch & Support", 
                description: "App Store submission and ongoing maintenance and updates"
              },
            ].map((phase, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-linear-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
                  {phase.step}
                </div>
                <h4 className="text-lg font-semibold text-white mb-3">{phase.title}</h4>
                <p className="text-white/70 text-sm">{phase.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}