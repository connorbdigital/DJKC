// @ts-nocheck
"use client";
import { User, Mail, Phone } from "lucide-react";

export function PersonalInfoForm({ formData, budgetRanges, onInputChange, onBudgetSelect }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6 text-center">
        Tell us about yourself
      </h2>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-white font-medium mb-2">
            <User className="inline w-4 h-4 mr-2" />
            Full Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={onInputChange}
            required
            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
            placeholder="Your full name"
          />
        </div>
        <div>
          <label className="block text-white font-medium mb-2">
            <Mail className="inline w-4 h-4 mr-2" />
            Email Address *
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={onInputChange}
            required
            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
            placeholder="your@email.com"
          />
        </div>
        <div>
          <label className="block text-white font-medium mb-2">
            <Phone className="inline w-4 h-4 mr-2" />
            Phone Number
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={onInputChange}
            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
            placeholder="+44 7XXX XXXXXX"
          />
        </div>
        <div>
          <label className="block text-white font-medium mb-2">
            Company/Organization
          </label>
          <input
            type="text"
            name="company"
            value={formData.company}
            onChange={onInputChange}
            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
            placeholder="Your company name"
          />
        </div>
      </div>

      <div className="mt-6">
        <label className="block text-white font-medium mb-4">
          Project Budget
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {budgetRanges.map((budget) => (
            <button
              key={budget.value}
              onClick={() => onBudgetSelect(budget.label)}
              className={`p-4 rounded-lg border transition-all duration-200 ${
                formData.budget === budget.label
                  ? "border-[#9333EA] bg-[#9333EA]/20"
                  : "border-white/20 bg-white/5 hover:border-white/40"
              }`}
            >
              <div className="text-2xl mb-2 text-center">
                {budget.icon}
              </div>
              <div className="text-white text-sm font-medium text-center">
                {budget.label}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
