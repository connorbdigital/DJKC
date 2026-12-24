// @ts-nocheck
"use client";

import { useEffect, useState } from "react";
import { CheckCircle, ArrowRight, Download, Calendar } from "lucide-react";
import useUser from "@/utils/useUser";

export default function PaymentSuccessPage() {
  const [sessionId, setSessionId] = useState(null);
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { data: user } = useUser();

  useEffect(() => {
    // Get session ID from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const sessionIdFromUrl = urlParams.get("session_id");
    setSessionId(sessionIdFromUrl);

    if (sessionIdFromUrl) {
      checkPaymentStatus(sessionIdFromUrl);
    } else {
      setLoading(false);
      setError("No session ID found");
    }
  }, []);

  const checkPaymentStatus = async (sessionId) => {
    try {
      const response = await fetch("/api/payment-status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sessionId }),
      });

      if (!response.ok) {
        throw new Error("Failed to check payment status");
      }

      const data = await response.json();
      setPaymentData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#9333EA]/30 border-t-[#9333EA] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/80">Confirming your payment...</p>
        </div>
      </div>
    );
  }

  if (error || !paymentData) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-red-400 text-2xl">✕</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-4">Payment Error</h1>
          <p className="text-white/70 mb-6">
            {error || "Unable to confirm payment status"}
          </p>
          <a
            href="/"
            className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
          >
            <span>Back to Home</span>
            <ArrowRight size={16} />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-linear-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/25">
            <CheckCircle size={40} className="text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Payment Successful! 🎉
          </h1>
          <p className="text-xl text-white/80 mb-2">
            Thank you for choosing our {paymentData.service}
          </p>
          <p className="text-white/60">
            We'll be in touch shortly to begin your project
          </p>
        </div>

        {/* Payment Details Card */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 sm:p-8 mb-8">
          <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>

          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-white/10">
              <span className="text-white/70">Service</span>
              <span className="text-white font-semibold">
                {paymentData.service}
              </span>
            </div>

            <div className="flex justify-between items-center py-3 border-b border-white/10">
              <span className="text-white/70">Amount Paid</span>
              <span className="text-white font-semibold">
                ${(paymentData.amount / 100).toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between items-center py-3 border-b border-white/10">
              <span className="text-white/70">Customer</span>
              <span className="text-white font-semibold">{user?.email}</span>
            </div>

            <div className="flex justify-between items-center py-3">
              <span className="text-white/70">Status</span>
              <span className="inline-flex items-center space-x-2 bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm font-semibold">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>Paid</span>
              </span>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 sm:p-8 mb-8">
          <h2 className="text-xl font-bold text-white mb-6">
            What Happens Next?
          </h2>

          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center shrink-0 mt-1">
                <span className="text-white font-bold text-sm">1</span>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-2">
                  Confirmation Email
                </h3>
                <p className="text-white/70 text-sm">
                  You'll receive a detailed confirmation email within the next
                  few minutes
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center shrink-0 mt-1">
                <span className="text-white font-bold text-sm">2</span>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-2">
                  Project Kickoff
                </h3>
                <p className="text-white/70 text-sm">
                  Our team will contact you within 24 hours to schedule your
                  project kickoff call
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center shrink-0 mt-1">
                <span className="text-white font-bold text-sm">3</span>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-2">
                  Development Begins
                </h3>
                <p className="text-white/70 text-sm">
                  We'll start working on your project and keep you updated
                  throughout the process
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/client-portal"
            className="inline-flex items-center justify-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 shadow-lg shadow-[#9333EA]/25"
          >
            <span>Access Client Portal</span>
            <ArrowRight size={16} />
          </a>

          <a
            href="/book-consultation"
            className="inline-flex items-center justify-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/20 transition-all duration-200"
          >
            <Calendar size={16} />
            <span>Schedule Follow-up</span>
          </a>

          <a
            href="/"
            className="inline-flex items-center justify-center space-x-2 text-white/80 hover:text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200"
          >
            <span>Back to Home</span>
          </a>
        </div>

        {/* Support Contact */}
        <div className="text-center mt-12 pt-8 border-t border-white/10">
          <p className="text-white/60 text-sm">
            Questions about your order?{" "}
            <a
              href="/contact"
              className="text-[#9333EA] hover:text-[#7C3AED] transition-colors duration-200"
            >
              Contact our support team
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
