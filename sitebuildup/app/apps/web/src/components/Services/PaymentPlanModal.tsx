// @ts-nocheck
"use client";
import PaymentPlanSelector from "@/components/pricing/PaymentPlanSelector";

export function PaymentPlanModal({ item, onSelect, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative w-full max-w-6xl max-h-[95vh] overflow-y-auto bg-linear-to-br from-[#0a0a1e] via-[#1a1a3e] to-[#1a1245] border border-white/20 rounded-3xl p-8">
        <PaymentPlanSelector
          basePrice={item.price}
          serviceName={item.name || item.title}
          onSelect={(plan) => {
            console.log("Payment plan selected in modal:", plan);
            onSelect(plan);
            // Don't auto-submit - let user fill out the form first
          }}
        />
      </div>
    </div>
  );
}
