// @ts-nocheck
"use client";
import { Check } from "lucide-react";
import { formatServicePrice } from "@/data/pricingData";

export function ServiceCard({ service, category, onLearnMore, onPurchase }) {
  return (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 hover:border-white/30 transition-all duration-300 group">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
          <service.icon size={24} className="text-white" />
        </div>
        <div className="text-right">
          <span className="text-2xl font-bold text-white">
            {formatServicePrice(service)}
          </span>
        </div>
      </div>

      <h3 className="text-xl font-semibold text-white mb-2">{service.name}</h3>
      <p className="text-white/70 text-sm mb-4 leading-relaxed">
        {service.description}
      </p>

      <div className="space-y-2 mb-6">
        {service.features.slice(0, 4).map((feature, index) => (
          <div key={index} className="flex items-center space-x-2">
            <Check size={16} className="text-green-400 shrink-0" />
            <span className="text-white/80 text-sm">{feature}</span>
          </div>
        ))}
        {service.features.length > 4 && (
          <span className="text-white/60 text-xs">
            +{service.features.length - 4} more features
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onLearnMore(service)}
          className="flex-1 px-4 py-2 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition-all duration-300 text-sm"
        >
          Learn More
        </button>
        <button
          onClick={() => onPurchase(service)}
          className="flex-1 px-4 py-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 text-sm"
        >
          Purchase
        </button>
      </div>
    </div>
  );
}
