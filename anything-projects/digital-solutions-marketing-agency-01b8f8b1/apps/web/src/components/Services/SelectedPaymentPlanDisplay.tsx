// @ts-nocheck
"use client";
import { CheckCircle } from "lucide-react";

export function SelectedPaymentPlanDisplay({
  selectedPaymentPlan,
  onChangePlan,
}) {
  if (!selectedPaymentPlan) return null;

  return (
    <div className="backdrop-blur-xl bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
      <h3 className="text-lg font-semibold text-white mb-3 flex items-center space-x-2">
        <CheckCircle size={20} className="text-green-400" />
        <span>Payment Plan Selected</span>
      </h3>
      <div className="flex justify-between items-center">
        <div>
          <p className="text-white font-medium">{selectedPaymentPlan.name}</p>
          <p className="text-white/70 text-sm">
            {selectedPaymentPlan.description}
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-white">
            £{selectedPaymentPlan.price.toLocaleString()}
          </p>
          {selectedPaymentPlan.savings > 0 && (
            <p className="text-green-400 text-sm">
              Save £{selectedPaymentPlan.savings.toLocaleString()}
            </p>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={onChangePlan}
        className="mt-4 text-[#9333EA] hover:text-[#7C3AED] text-sm font-medium"
      >
        Change payment plan
      </button>
    </div>
  );
}
