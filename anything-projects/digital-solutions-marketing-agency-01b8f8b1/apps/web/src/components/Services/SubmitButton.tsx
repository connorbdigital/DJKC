// @ts-nocheck
import { Shield, ArrowRight } from "lucide-react";

export function SubmitButton({ isSubmitting, hasSelectedPaymentPlan }) {
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] hover:from-[#7C3AED] hover:to-[#3730A3] text-white py-6 px-8 rounded-xl font-bold text-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl hover:shadow-2xl relative overflow-hidden group"
    >
      {/* Button Shine Effect */}
      <div className="absolute inset-0 bg-linear-to-r from-white/10 to-white/5 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>

      {isSubmitting ? (
        <>
          <div className="animate-spin rounded-full h-6 w-6 border-3 border-white/30 border-t-white relative z-10" />
          <span className="relative z-10">Processing Secure Order...</span>
        </>
      ) : hasSelectedPaymentPlan ? (
        <>
          <Shield size={24} className="relative z-10" />
          <span className="relative z-10">Complete Secure Order</span>
          <ArrowRight size={24} className="relative z-10" />
        </>
      ) : (
        <>
          <Shield size={24} className="relative z-10" />
          <span className="relative z-10">Continue to Payment Options</span>
          <ArrowRight size={24} className="relative z-10" />
        </>
      )}
    </button>
  );
}
