// @ts-nocheck
"use client";
import { Shield, AlertCircle } from "lucide-react";

export function TermsAgreement({ formData, errors, onInputChange }) {
  return (
    <div className="space-y-6 p-6 bg-white/5 rounded-2xl border border-white/10">
      <h3 className="text-xl font-semibold text-white flex items-center">
        <Shield size={20} className="mr-3 text-[#9333EA]" />
        Terms & Conditions
      </h3>

      <label className="flex items-start space-x-4">
        <input
          type="checkbox"
          checked={formData.agreeToTerms}
          onChange={(e) => onInputChange("agreeToTerms", e.target.checked)}
          className="mt-1 w-5 h-5 text-[#9333EA] bg-white/10 border-white/30 rounded-sm focus:ring-[#9333EA] focus:ring-2"
        />
        <span className="text-white/90 leading-relaxed">
          I acknowledge and agree to the{" "}
          <a href="/terms" className="text-[#9333EA] underline font-semibold">
            Terms and Conditions
          </a>{" "}
          and{" "}
          <a href="/privacy" className="text-[#9333EA] underline font-semibold">
            Privacy Policy
          </a>
          . I understand that this is a professional service agreement. *
        </span>
      </label>
      {errors.agreeToTerms && (
        <p className="text-red-400 flex items-center space-x-1">
          <AlertCircle size={16} />
          <span>{errors.agreeToTerms}</span>
        </p>
      )}

      <label className="flex items-start space-x-4">
        <input
          type="checkbox"
          checked={formData.agreeToMarketing}
          onChange={(e) => onInputChange("agreeToMarketing", e.target.checked)}
          className="mt-1 w-5 h-5 text-[#9333EA] bg-white/10 border-white/30 rounded-sm focus:ring-[#9333EA] focus:ring-2"
        />
        <span className="text-white/80">
          I would like to receive updates about new services, case studies, and
          exclusive offers
        </span>
      </label>
    </div>
  );
}
