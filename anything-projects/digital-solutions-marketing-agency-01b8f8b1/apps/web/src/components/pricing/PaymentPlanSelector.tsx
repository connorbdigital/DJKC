// @ts-nocheck
"use client";
import { useState } from "react";
import {
  Check,
  Zap,
  Crown,
  CreditCard,
  Calendar,
  TrendingDown,
  Sparkles,
} from "lucide-react";

export default function PaymentPlanSelector({
  basePrice,
  serviceName,
  onSelect,
}) {
  const [selectedPlan, setSelectedPlan] = useState("upfront");

  const plans = [
    {
      id: "upfront",
      name: "Pay Upfront",
      icon: Crown,
      color: "from-purple-500 to-pink-500",
      discount: 20,
      price: basePrice * 0.8, // 20% OFF for paying upfront
      savings: basePrice * 0.2,
      popular: true,
      badge: "BEST DEAL - 20% OFF",
      description: "Pay once, save the most",
      features: [
        "20% discount",
        `Save £${(basePrice * 0.2).toLocaleString()}`,
        "Immediate access",
        "Priority support included",
        "Free updates for life",
      ],
    },
    {
      id: "monthly",
      name: "Monthly Subscription",
      icon: CreditCard,
      color: "from-orange-500 to-red-500",
      discount: -15, // NEGATIVE discount = 15% premium
      price: Math.round((basePrice * 1.15) / 12), // 15% premium + divided by 12
      totalPrice: Math.round(basePrice * 1.15),
      savings: 0,
      popular: false,
      badge: "+15% Fee",
      description: "Most flexible, highest cost",
      features: [
        `£${Math.round((basePrice * 1.15) / 12)}/month`,
        "12 monthly payments",
        "15% convenience fee",
        `Total: £${Math.round(basePrice * 1.15).toLocaleString()}`,
        "Cancel anytime (6 month min)",
      ],
    },
  ];

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan.id);
    onSelect?.(plan);
  };

  return (
    <div className="w-full">
      <div className="text-center mb-6 sm:mb-8">
        <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
          Choose Your Payment Plan
        </h3>
        <p className="text-sm sm:text-base text-white/70">
          Pay upfront and save 20%
        </p>
      </div>

      {/* Mobile-Optimized Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            onClick={() => handleSelectPlan(plan)}
            className={`relative cursor-pointer border-2 rounded-xl sm:rounded-2xl p-4 sm:p-6 transition-all duration-300 ${
              selectedPlan === plan.id
                ? "border-[#9333EA] bg-[#9333EA]/10 ring-2 ring-[#9333EA]/30 scale-[1.02]"
                : "border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10 active:scale-95"
            } ${plan.popular ? "md:-mt-4 md:scale-110" : ""}`}
          >
            {plan.popular && (
              <div className="absolute -top-2 sm:-top-3 left-1/2 transform -translate-x-1/2">
                <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white text-[10px] sm:text-xs px-3 sm:px-4 py-1 rounded-full font-bold whitespace-nowrap">
                  MOST POPULAR
                </div>
              </div>
            )}

            <div
              className={`w-10 h-10 sm:w-12 sm:h-12 bg-linear-to-r ${plan.color} rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4`}
            >
              <plan.icon size={20} className="sm:w-6 sm:h-6 text-white" />
            </div>

            <div className="mb-3 sm:mb-4">
              <div className="text-white font-bold text-base sm:text-lg mb-1">
                {plan.name}
              </div>
              <div className="text-white/60 text-xs sm:text-sm">
                {plan.description}
              </div>
            </div>

            <div className="mb-3 sm:mb-4">
              {plan.savings > 0 && (
                <div className="flex items-center gap-2 mb-2">
                  <TrendingDown
                    size={14}
                    className="sm:w-4 sm:h-4 text-green-400"
                  />
                  <span className="text-green-400 text-xs sm:text-sm font-medium">
                    Save £{plan.savings.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="text-2xl sm:text-3xl font-bold text-white">
                {plan.id === "monthly" || plan.monthlyAmount ? (
                  <>
                    £{(plan.monthlyAmount || plan.price).toLocaleString()}
                    <span className="text-base sm:text-lg text-white/60">
                      /mo
                    </span>
                  </>
                ) : (
                  `£${plan.price.toLocaleString()}`
                )}
              </div>
              {(plan.id === "monthly" || plan.monthlyAmount) && (
                <div className="text-white/60 text-xs sm:text-sm">
                  Total: £{(plan.totalPrice || plan.price).toLocaleString()}
                </div>
              )}
            </div>

            <div className="space-y-1.5 sm:space-y-2 mb-4 sm:mb-6">
              {plan.features.map((feature, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <Check
                    size={14}
                    className="sm:w-4 sm:h-4 text-green-400 mt-0.5 shrink-0"
                  />
                  <span className="text-white/80 text-xs sm:text-sm leading-tight">
                    {feature}
                  </span>
                </div>
              ))}
            </div>

            {selectedPlan === plan.id && (
              <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4">
                <div className="bg-[#9333EA] text-white text-center py-2 rounded-lg font-bold text-xs sm:text-sm">
                  Selected ✓
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Context Messages */}
      {selectedPlan === "upfront" && (
        <div className="bg-linear-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl p-4 sm:p-6">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="bg-purple-500 p-2 sm:p-3 rounded-lg sm:rounded-xl shrink-0">
              <Crown size={20} className="sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-white font-bold mb-1 sm:mb-2 text-sm sm:text-base">
                🎉 You're Saving 20% - Smart Choice!
              </h4>
              <p className="text-white/70 text-xs sm:text-sm leading-relaxed">
                By paying upfront, you're getting the absolute best deal - £
                {(basePrice * 0.2).toLocaleString()} in instant savings. Plus
                priority support and lifetime updates!
              </p>
            </div>
          </div>
        </div>
      )}

      {selectedPlan === "monthly" && (
        <div className="bg-linear-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-xl p-4 sm:p-6">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="bg-orange-500 p-2 sm:p-3 rounded-lg sm:rounded-xl shrink-0">
              <CreditCard size={20} className="sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-white font-bold mb-1 sm:mb-2 text-sm sm:text-base">
                💡 Save Money by Paying Upfront
              </h4>
              <p className="text-white/70 text-xs sm:text-sm mb-2 sm:mb-3 leading-relaxed">
                Monthly payments are convenient, but you're paying £
                {(basePrice * 0.35).toLocaleString()} MORE (35% total) compared
                to paying upfront!
              </p>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 text-xs sm:text-sm">
                <div className="bg-white/10 px-3 py-1.5 rounded-sm whitespace-nowrap">
                  <span className="text-white/60">Monthly: </span>
                  <span className="text-white font-bold">
                    £{Math.round(basePrice * 1.15).toLocaleString()}
                  </span>
                </div>
                <div className="text-white/60 hidden sm:block">vs</div>
                <div className="bg-green-500/20 px-3 py-1.5 rounded-sm border border-green-500/30 whitespace-nowrap">
                  <span className="text-green-400">Upfront: </span>
                  <span className="text-white font-bold">
                    £{(basePrice * 0.8).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
