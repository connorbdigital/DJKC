// @ts-nocheck
"use client";
import { MessageSquare } from "lucide-react";
import { BookingSummary } from "./BookingSummary";

export function ProjectDetailsForm({ formData, services, error, onInputChange }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6 text-center">
        Project details & Review
      </h2>

      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <label className="block text-white font-medium mb-2">
            <MessageSquare className="inline w-4 h-4 mr-2" />
            Tell us about your project
          </label>
          <textarea
            name="message"
            value={formData.message}
            onChange={onInputChange}
            rows={8}
            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
            placeholder="Describe your project goals, requirements, timeline, and any specific features you need..."
          />
        </div>

        <BookingSummary formData={formData} services={services} />
      </div>

      {error && (
        <div className="mt-6 bg-red-500/20 border border-red-500/50 rounded-lg p-4">
          <p className="text-red-300">{error}</p>
        </div>
      )}
    </div>
  );
}
