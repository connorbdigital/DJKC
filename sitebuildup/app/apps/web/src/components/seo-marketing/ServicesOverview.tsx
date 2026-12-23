// @ts-nocheck
"use client";
import { CheckCircle } from "lucide-react";

export default function ServicesOverview({
  serviceCategories,
  selectedService,
  setSelectedService,
}) {
  return (
    <section className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Complete Digital Marketing
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Solutions
            </span>
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            From SEO to social media, we cover every aspect of your digital
            presence
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {Object.entries(serviceCategories).map(([key, service]) => {
            const IconComponent = service.icon;
            return (
              <div
                key={key}
                onClick={() => setSelectedService(key)}
                className={`backdrop-blur-xl border rounded-2xl p-6 cursor-pointer transition-all duration-300 ${
                  selectedService === key
                    ? "bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border-[#9333EA]/50"
                    : "bg-white/10 border-white/20 hover:bg-white/20"
                }`}
              >
                <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-lg flex items-center justify-center mb-4">
                  <IconComponent size={24} className="text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {service.name}
                </h3>
                <p className="text-white/70 text-sm mb-4 leading-relaxed">
                  {service.description}
                </p>
                <ul className="space-y-1">
                  {service.features.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-2">
                      <CheckCircle
                        size={12}
                        className="text-green-400 shrink-0"
                      />
                      <span className="text-white/60 text-xs">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
