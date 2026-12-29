// @ts-nocheck
"use client";
import { useState } from "react";
import { automationServices } from "@/app/services/business-automation/data";

export default function ServicesOverview() {
  const [selectedService, setSelectedService] = useState("crm");

  const service = automationServices[selectedService];
  const ServiceIcon = service.icon;

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
            Business Automation
            <span className="block bg-linear-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
              Services
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto">
            Streamline operations, eliminate manual tasks, and scale your business 
            with our comprehensive automation solutions.
          </p>
        </div>

        {/* Service Selector */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {Object.entries(automationServices).map(([key, serviceItem]) => {
            const Icon = serviceItem.icon;
            return (
              <button
                key={key}
                onClick={() => setSelectedService(key)}
                className={`group flex items-center space-x-3 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  selectedService === key
                    ? "bg-linear-to-r from-indigo-600 to-blue-600 text-white shadow-lg"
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
                <div className="w-16 h-16 bg-linear-to-r from-indigo-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <ServiceIcon size={32} className="text-white" />
                </div>
                <div>
                  <h3 className="text-2xl lg:text-3xl font-bold text-white mb-2">
                    {service.name}
                  </h3>
                  <div className="text-2xl font-bold text-indigo-400">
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
                      <div className="w-8 h-8 bg-linear-to-r from-indigo-500 to-blue-500 rounded-lg flex items-center justify-center shrink-0">
                        <BenefitIcon size={16} className="text-white" />
                      </div>
                      <span className="text-white/90">{benefit.text}</span>
                    </div>
                  );
                })}
              </div>

              <button className="bg-linear-to-r from-indigo-600 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-indigo-700 hover:to-blue-700 transition-all duration-200">
                Get Started
              </button>
            </div>

            <div>
              <h4 className="text-xl font-semibold text-white mb-6">What's Included:</h4>
              <div className="space-y-4">
                {service.features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-linear-to-r from-indigo-500 to-blue-500 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                    <span className="text-white/80">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}