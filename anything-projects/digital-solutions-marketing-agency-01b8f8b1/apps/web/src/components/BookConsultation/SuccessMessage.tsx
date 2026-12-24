// @ts-nocheck
import { CheckCircle } from "lucide-react";

export function SuccessMessage({ formData, services }) {
  return (
    <div className="min-h-screen bg-linear-to-br from-[#0f0f25] via-[#1a1a3e] to-[#0f0f25] pt-20">
      <div className="max-w-2xl mx-auto px-4 py-20">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-white mb-4">
            Consultation Booked! 🎉
          </h1>
          <p className="text-white/80 text-lg mb-6">
            Thank you for booking your consultation. We'll send you a
            confirmation email with all the details shortly.
          </p>
          <div className="bg-white/10 rounded-lg p-6 mb-6 text-left">
            <h3 className="text-white font-semibold mb-4">Booking Summary:</h3>
            <div className="space-y-2 text-white/80">
              <p>
                <strong>Service:</strong> {formData.service}
              </p>
              <p>
                <strong>Date:</strong>{" "}
                {new Date(formData.preferredDate).toLocaleDateString("en-GB", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <p>
                <strong>Time:</strong> {formData.preferredTime}
              </p>
              <p>
                <strong>Duration:</strong>{" "}
                {services.find((s) => s.name === formData.service)?.duration ||
                  "45 min"}
              </p>
            </div>
          </div>
          <div className="bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-lg p-4 mb-6">
            <p className="text-white font-semibold">What happens next?</p>
            <ul className="text-white/80 text-left mt-2 space-y-1 text-sm">
              <li>✅ You'll receive a confirmation email within 5 minutes</li>
              <li>✅ We'll send you a calendar invite with meeting details</li>
              <li>✅ Our team will prepare a custom proposal for your project</li>
              <li>
                ✅ We'll call you at the scheduled time via Google Meet/Zoom
              </li>
            </ul>
          </div>
          <div className="flex gap-4 justify-center">
            <a
              href="/"
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
            >
              Back to Home
            </a>
            <a
              href="/contact"
              className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200"
            >
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
