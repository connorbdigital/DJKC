// @ts-nocheck
"use client";
import { Check, Star, CreditCard } from "lucide-react";
import { GuestCheckoutForm } from "./GuestCheckoutForm";

export function SubscriptionPlanCard({
  plan,
  formatPrice,
  processingPlan,
  showGuestForm,
  guestInfo,
  setGuestInfo,
  onPlanPurchase,
  onGuestCheckout,
  setShowGuestForm,
  user,
}) {
  const PlanIcon = plan.icon;
  const isProcessing = processingPlan === plan.name;
  const showingGuestForm = showGuestForm === plan.name;

  return (
    <div
      className={`relative backdrop-blur-xl border rounded-2xl p-6 sm:p-8 transition-all duration-500 transform hover:scale-105 group ${
        plan.highlighted
          ? "bg-white/20 border-[#9333EA] shadow-2xl shadow-[#9333EA]/20 scale-105 sm:scale-100 sm:hover:scale-105"
          : "bg-white/10 border-white/20 hover:bg-white/20 hover:border-white/30"
      }`}
    >
      {plan.badge && (
        <div className="absolute -top-3 sm:-top-4 left-1/2 transform -translate-x-1/2">
          <div
            className={`bg-linear-to-r ${plan.color} text-white px-4 sm:px-6 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold flex items-center space-x-1 shadow-lg animate-pulse`}
          >
            <Star size={14} className="fill-current sm:w-4 sm:h-4" />
            <span>{plan.badge}</span>
          </div>
        </div>
      )}

      <div className="text-center mb-6 sm:mb-8">
        <div
          className={`w-16 h-16 bg-linear-to-r ${plan.color} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg`}
        >
          <PlanIcon size={32} className="text-white" />
        </div>

        <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 relative z-20">
          <span className="relative z-30">{plan.name}</span>
        </h3>
        <p className="text-white/60 group-hover:text-white/80 text-sm mb-4 px-2 transition-colors duration-300">
          {plan.description}
        </p>
        <div className="flex items-baseline justify-center">
          <span className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white relative z-20">
            <span className="relative z-30">
              £{plan.price.toString().replace("£", "")}
            </span>
          </span>
          <span className="text-white/60 group-hover:text-white/80 ml-1 sm:ml-2 text-sm sm:text-base transition-colors duration-300">
            {plan.period}
          </span>
        </div>
      </div>

      <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
        {plan.features.map((feature, featureIndex) => (
          <div
            key={featureIndex}
            className="flex items-start space-x-3 group-hover:translate-x-1 transition-transform duration-300"
            style={{ transitionDelay: `${featureIndex * 50}ms` }}
          >
            <div
              className={`w-5 h-5 bg-linear-to-r ${plan.color} rounded-full flex items-center justify-center shrink-0 mt-0.5 shadow-xs`}
            >
              <Check size={12} className="text-white" />
            </div>
            <span className="text-white/80 group-hover:text-white/90 text-sm sm:text-base leading-relaxed transition-colors duration-300">
              {feature}
            </span>
          </div>
        ))}
      </div>

      {showingGuestForm && (
        <GuestCheckoutForm
          guestInfo={guestInfo}
          setGuestInfo={setGuestInfo}
          onSubmit={() => onGuestCheckout(plan)}
          onCancel={() => setShowGuestForm(null)}
        />
      )}

      <button
        onClick={() => onPlanPurchase(plan)}
        disabled={isProcessing}
        className={`w-full py-3 px-6 rounded-xl font-semibold transition-all duration-300 text-sm sm:text-base relative overflow-hidden group/btn disabled:opacity-50 disabled:cursor-not-allowed ${
          plan.highlighted
            ? `bg-linear-to-r ${plan.color} text-white hover:shadow-xl hover:shadow-[#9333EA]/40 transform hover:scale-105`
            : "backdrop-blur-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 hover:border-white/40"
        }`}
      >
        <div className="absolute inset-0 bg-linear-to-r from-white/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>

        <div className="relative flex items-center justify-center space-x-2">
          {isProcessing ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>Processing...</span>
            </>
          ) : (
            <>
              <CreditCard size={16} className="sm:w-4 sm:h-4" />
              <span>
                {plan.name === "Enterprise" ? "Purchase Enterprise" : plan.cta}
              </span>
            </>
          )}
        </div>
      </button>

      {plan.name === "Enterprise" && !isProcessing && (
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => {
              document
                .querySelector("#contact")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="flex-1 py-2 px-4 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition-all duration-300 text-sm"
          >
            Contact Sales
          </button>
          <a
            href="/book-consultation"
            className="flex-1 py-2 px-4 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition-all duration-300 text-sm text-center"
          >
            Free Consultation
          </a>
        </div>
      )}

      {!user && plan.name !== "Enterprise" && !showingGuestForm && (
        <p className="text-white/60 text-xs text-center mt-3">
          No account needed - we'll create one for you after payment
        </p>
      )}

      {plan.highlighted && (
        <div
          className={`absolute inset-0 bg-linear-to-r ${plan.color} opacity-20 rounded-2xl -z-10 blur-xl group-hover:opacity-30 transition-opacity duration-500`}
        ></div>
      )}
    </div>
  );
}
