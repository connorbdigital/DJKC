// @ts-nocheck
"use client";

import { useState, useMemo } from "react";
import {
  Globe,
  Smartphone,
  Bot,
  ShoppingCart,
  TrendingUp,
  Package,
  Sparkles,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

const SERVICES = [
  {
    id: "website",
    name: "Website",
    icon: Globe,
    color: "#4F46E5",
    basePrice: 995,
    options: [
      {
        id: "pages",
        label: "Number of pages",
        min: 5,
        max: 50,
        step: 5,
        pricePerUnit: 100,
        unit: "pages",
      },
      { id: "ecommerce", label: "E-Commerce features", price: 500 },
      { id: "blog", label: "Blog system", price: 200 },
      { id: "booking", label: "Booking system", price: 400 },
      { id: "multilingual", label: "Multi-language", price: 600 },
    ],
  },
  {
    id: "mobile",
    name: "Mobile App",
    icon: Smartphone,
    color: "#9333EA",
    basePrice: 4995,
    options: [
      {
        id: "platforms",
        label: "Platforms",
        choices: [
          { label: "iOS only", price: 0 },
          { label: "Android only", price: 0 },
          { label: "iOS + Android", price: 1000 },
        ],
      },
      { id: "auth", label: "User authentication", price: 800 },
      { id: "payments", label: "In-app payments", price: 1200 },
      { id: "push", label: "Push notifications", price: 500 },
      { id: "offline", label: "Offline mode", price: 1500 },
    ],
  },
  {
    id: "ai",
    name: "AI Automation",
    icon: Bot,
    color: "#06B6D4",
    basePrice: 1495,
    options: [
      { id: "chatbot", label: "AI chatbot", price: 500 },
      {
        id: "workflows",
        label: "Automated workflows",
        min: 1,
        max: 10,
        step: 1,
        pricePerUnit: 200,
        unit: "workflows",
      },
      {
        id: "integration",
        label: "Third-party integrations",
        min: 1,
        max: 5,
        step: 1,
        pricePerUnit: 300,
        unit: "integrations",
      },
    ],
  },
  {
    id: "seo",
    name: "SEO Package",
    icon: TrendingUp,
    color: "#10B981",
    basePrice: 499,
    monthly: true,
    options: [
      {
        id: "keywords",
        label: "Target keywords",
        min: 5,
        max: 50,
        step: 5,
        pricePerUnit: 50,
        unit: "keywords",
      },
      {
        id: "content",
        label: "Monthly blog posts",
        min: 0,
        max: 8,
        step: 1,
        pricePerUnit: 100,
        unit: "posts",
      },
      { id: "ppc", label: "Google Ads management", price: 300 },
    ],
  },
];

export default function InteractivePricingCalculator() {
  const [selectedService, setSelectedService] = useState("website");
  const [selections, setSelections] = useState({});

  const service = SERVICES.find((s) => s.id === selectedService);

  const totalPrice = useMemo(() => {
    if (!service) return 0;
    let total = service.basePrice;

    service.options.forEach((option) => {
      const value = selections[`${selectedService}_${option.id}`];

      if (option.choices) {
        // Radio button choice
        const choice = option.choices.find((c) => c.label === value);
        if (choice) total += choice.price;
      } else if (option.pricePerUnit) {
        // Slider
        const quantity = value || option.min || 1;
        total += (quantity - (option.min || 1)) * option.pricePerUnit;
      } else if (value) {
        // Checkbox
        total += option.price;
      }
    });

    return total;
  }, [selectedService, selections, service]);

  const handleSliderChange = (optionId, value) => {
    setSelections((prev) => ({
      ...prev,
      [`${selectedService}_${optionId}`]: parseInt(value),
    }));
  };

  const handleCheckboxChange = (optionId, checked) => {
    setSelections((prev) => ({
      ...prev,
      [`${selectedService}_${optionId}`]: checked,
    }));
  };

  const handleRadioChange = (optionId, choice) => {
    setSelections((prev) => ({
      ...prev,
      [`${selectedService}_${optionId}`]: choice,
    }));
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Service selector */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {SERVICES.map((svc) => (
          <button
            key={svc.id}
            onClick={() => setSelectedService(svc.id)}
            className={`relative rounded-xl p-4 transition-all ${
              selectedService === svc.id
                ? "border-2 scale-105"
                : "border border-white/10 hover:border-white/20"
            }`}
            style={{
              background:
                selectedService === svc.id
                  ? `linear-gradient(135deg, ${svc.color}20, ${svc.color}10)`
                  : "rgba(255,255,255,0.03)",
              backdropFilter: "blur(16px)",
              borderColor: selectedService === svc.id ? svc.color : undefined,
            }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3"
              style={{
                background: `${svc.color}20`,
                border: `1px solid ${svc.color}30`,
              }}
            >
              <svc.icon className="w-6 h-6" style={{ color: svc.color }} />
            </div>
            <div className="text-white font-bold text-sm text-center">
              {svc.name}
            </div>
            {svc.monthly && (
              <div className="text-white/40 text-xs text-center">/month</div>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Configuration panel */}
        <div className="lg:col-span-2">
          <div
            className="rounded-2xl border border-white/10 p-8"
            style={{
              background: "rgba(255,255,255,0.03)",
              backdropFilter: "blur(16px)",
            }}
          >
            <h3 className="text-2xl font-bold text-white mb-6">
              Configure Your {service?.name}
            </h3>

            <div className="space-y-8">
              {service?.options.map((option) => (
                <div key={option.id}>
                  <label className="block text-white font-medium mb-3">
                    {option.label}
                  </label>

                  {option.pricePerUnit ? (
                    // Slider
                    <div>
                      <input
                        type="range"
                        min={option.min}
                        max={option.max}
                        step={option.step}
                        value={
                          selections[`${selectedService}_${option.id}`] ||
                          option.min
                        }
                        onChange={(e) =>
                          handleSliderChange(option.id, e.target.value)
                        }
                        className="w-full accent-purple-600"
                      />
                      <div className="flex justify-between mt-2 text-sm text-white/60">
                        <span>
                          {option.min} {option.unit}
                        </span>
                        <span className="text-white font-bold">
                          {selections[`${selectedService}_${option.id}`] ||
                            option.min}{" "}
                          {option.unit}
                        </span>
                        <span>
                          {option.max} {option.unit}
                        </span>
                      </div>
                    </div>
                  ) : option.choices ? (
                    // Radio buttons
                    <div className="space-y-2">
                      {option.choices.map((choice) => (
                        <label
                          key={choice.label}
                          className="flex items-center gap-3 p-3 rounded-lg border border-white/10 hover:border-white/20 transition-colors cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={`${selectedService}_${option.id}`}
                            checked={
                              selections[`${selectedService}_${option.id}`] ===
                              choice.label
                            }
                            onChange={() =>
                              handleRadioChange(option.id, choice.label)
                            }
                            className="accent-purple-600"
                          />
                          <span className="flex-1 text-white">
                            {choice.label}
                          </span>
                          {choice.price > 0 && (
                            <span className="text-white/60 text-sm">
                              +£{choice.price.toLocaleString()}
                            </span>
                          )}
                        </label>
                      ))}
                    </div>
                  ) : (
                    // Checkbox
                    <label className="flex items-center justify-between p-4 rounded-lg border border-white/10 hover:border-white/20 transition-colors cursor-pointer">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={
                            selections[`${selectedService}_${option.id}`] ||
                            false
                          }
                          onChange={(e) =>
                            handleCheckboxChange(option.id, e.target.checked)
                          }
                          className="w-5 h-5 accent-purple-600"
                        />
                        <span className="text-white">{option.label}</span>
                      </div>
                      <span className="text-white/60">
                        +£{option.price.toLocaleString()}
                      </span>
                    </label>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Price summary (sticky) */}
        <div>
          <div
            className="sticky top-24 rounded-2xl border border-[#9333EA]/30 p-6"
            style={{
              background:
                "linear-gradient(135deg, rgba(147,51,234,0.1), rgba(79,70,229,0.05))",
              backdropFilter: "blur(16px)",
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-[#9333EA]" />
              <h3 className="text-lg font-bold text-white">Your Quote</h3>
            </div>

            <div className="mb-6">
              <div className="text-white/60 text-sm mb-1">
                Estimated {service?.monthly ? "monthly" : "total"} cost
              </div>
              <div className="text-5xl font-black text-white mb-1">
                £{totalPrice.toLocaleString()}
              </div>
              {service?.monthly && (
                <div className="text-white/40 text-sm">
                  /month, billed monthly
                </div>
              )}
            </div>

            <div className="space-y-3 mb-6 text-sm">
              <div className="flex items-center gap-2 text-white/70">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>30-day money-back guarantee</span>
              </div>
              <div className="flex items-center gap-2 text-white/70">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>
                  Delivery in {service?.id === "mobile" ? "12-16" : "2-4"} weeks
                </span>
              </div>
              <div className="flex items-center gap-2 text-white/70">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>30 days free support included</span>
              </div>
            </div>

            <a
              href={`/book-consultation?service=${selectedService}&price=${totalPrice}`}
              className="flex items-center justify-center gap-2 w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 rounded-xl font-bold hover:opacity-90 transition-opacity mb-3"
            >
              Book Free Consultation <ArrowRight className="w-5 h-5" />
            </a>

            <p className="text-white/40 text-xs text-center">
              No commitment required • Get a detailed proposal
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
