// @ts-nocheck
"use client";
import { ChevronLeft, ChevronRight, CheckCircle } from "lucide-react";

export function NavigationButtons({
  currentStep,
  isSubmitting,
  canProceed,
  onPrevious,
  onNext,
  onSubmit,
}) {
  return (
    <div className="flex justify-between mt-8">
      <button
        onClick={onPrevious}
        disabled={currentStep === 1}
        className="flex items-center space-x-2 px-6 py-3 bg-white/10 border border-white/20 text-white rounded-lg font-medium hover:bg-white/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ChevronLeft size={20} />
        <span>Previous</span>
      </button>

      {currentStep < 4 ? (
        <button
          onClick={onNext}
          disabled={!canProceed}
          className="flex items-center space-x-2 px-6 py-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-lg font-medium hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>Next</span>
          <ChevronRight size={20} />
        </button>
      ) : (
        <button
          onClick={onSubmit}
          disabled={isSubmitting || !canProceed}
          className="flex items-center space-x-2 px-8 py-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-lg font-medium hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Booking...</span>
            </>
          ) : (
            <>
              <CheckCircle size={20} />
              <span>Book Consultation</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
