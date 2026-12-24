// @ts-nocheck
"use client";
import { useState } from "react";
import {
  Calculator,
  TrendingUp,
  DollarSign,
  Clock,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function ROICalculator() {
  const [projectType, setProjectType] = useState("website");
  const [currentRevenue, setCurrentRevenue] = useState(50000);
  const [investmentBudget, setInvestmentBudget] = useState(5000);

  const projectROI = {
    website: { conversionIncrease: 0.3, timeToROI: 3 },
    mobileApp: { conversionIncrease: 0.4, timeToROI: 4 },
    aiAutomation: { conversionIncrease: 0.6, timeToROI: 2 },
    seoMarketing: { conversionIncrease: 0.28, timeToROI: 6 },
    ecommerce: { conversionIncrease: 0.34, timeToROI: 3 },
  };

  const calculateROI = () => {
    const roi = projectROI[projectType];
    const revenueIncrease = currentRevenue * roi.conversionIncrease;
    const annualIncrease = revenueIncrease * 12;
    const netProfit = annualIncrease - investmentBudget;
    const roiPercentage = ((netProfit / investmentBudget) * 100).toFixed(0);
    const paybackMonths = (investmentBudget / revenueIncrease).toFixed(1);

    return {
      monthlyIncrease: revenueIncrease,
      annualIncrease: annualIncrease,
      netProfit: netProfit,
      roiPercentage: roiPercentage,
      paybackMonths: parseFloat(paybackMonths),
      timeToROI: roi.timeToROI,
    };
  };

  const results = calculateROI();

  return (
    <section className="relative py-16 sm:py-24 px-4 sm:px-6 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-linear-to-b from-[#0F0F23] via-[#1a1a2e] to-[#0F0F23]">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJtIDYwIDAgTCAwIDAgMCA2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTMzM0VBIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-[#10B981]/10 border border-[#10B981]/30 rounded-full px-4 py-2 mb-4">
            <Calculator className="w-4 h-4 text-[#10B981]" />
            <span className="text-[#10B981] font-semibold text-sm">
              Interactive Tool
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Calculate Your{" "}
            <span className="bg-linear-to-r from-[#10B981] to-[#06B6D4] bg-clip-text text-transparent">
              ROI
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto">
            See the potential return on your investment with our interactive
            calculator
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Calculator Inputs */}
          <div className="bg-linear-to-br from-[#1a1a3e] to-[#262654] border border-white/10 rounded-2xl p-6 sm:p-8">
            <h3 className="text-2xl font-bold text-white mb-6">Your Details</h3>

            {/* Project Type */}
            <div className="mb-6">
              <label className="block text-white font-semibold mb-3">
                Project Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { value: "website", label: "Website", icon: "🌐" },
                  { value: "mobileApp", label: "Mobile App", icon: "📱" },
                  { value: "aiAutomation", label: "AI Automation", icon: "🤖" },
                  {
                    value: "seoMarketing",
                    label: "SEO & Marketing",
                    icon: "📈",
                  },
                  { value: "ecommerce", label: "E-commerce", icon: "🛒" },
                ].map((type) => (
                  <button
                    key={type.value}
                    onClick={() => setProjectType(type.value)}
                    className={`p-3 rounded-xl font-semibold text-sm transition-all ${
                      projectType === type.value
                        ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                        : "bg-white/10 text-white/70 hover:bg-white/20"
                    }`}
                  >
                    {type.icon} {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Current Monthly Revenue */}
            <div className="mb-6">
              <label className="block text-white font-semibold mb-2">
                Current Monthly Revenue
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60">
                  £
                </span>
                <input
                  type="range"
                  min="10000"
                  max="500000"
                  step="10000"
                  value={currentRevenue}
                  onChange={(e) => setCurrentRevenue(parseInt(e.target.value))}
                  className="w-full mb-2"
                />
                <input
                  type="number"
                  value={currentRevenue}
                  onChange={(e) => setCurrentRevenue(parseInt(e.target.value))}
                  className="w-full bg-white/10 text-white px-4 py-3 pl-8 rounded-xl border border-white/10 focus:border-[#9333EA] focus:outline-hidden"
                />
              </div>
              <div className="text-white/60 text-sm mt-2">
                £{(currentRevenue / 1000).toFixed(0)}K per month
              </div>
            </div>

            {/* Investment Budget */}
            <div className="mb-6">
              <label className="block text-white font-semibold mb-2">
                Investment Budget
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60">
                  £
                </span>
                <input
                  type="range"
                  min="2000"
                  max="50000"
                  step="1000"
                  value={investmentBudget}
                  onChange={(e) =>
                    setInvestmentBudget(parseInt(e.target.value))
                  }
                  className="w-full mb-2"
                />
                <input
                  type="number"
                  value={investmentBudget}
                  onChange={(e) =>
                    setInvestmentBudget(parseInt(e.target.value))
                  }
                  className="w-full bg-white/10 text-white px-4 py-3 pl-8 rounded-xl border border-white/10 focus:border-[#9333EA] focus:outline-hidden"
                />
              </div>
              <div className="text-white/60 text-sm mt-2">
                £{(investmentBudget / 1000).toFixed(0)}K one-time investment
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-6">
            {/* ROI Percentage */}
            <div className="bg-linear-to-br from-green-500/20 to-emerald-500/20 border-2 border-green-500/50 rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-8 h-8 text-green-400" />
                <div>
                  <div className="text-white/70 text-sm">Projected ROI</div>
                  <div className="text-5xl font-black text-white">
                    {results.roiPercentage}%
                  </div>
                </div>
              </div>
              <div className="text-green-400 font-bold">
                Return on Investment in {results.timeToROI} months
              </div>
            </div>

            {/* Monthly Increase */}
            <div className="bg-linear-to-br from-[#1a1a3e] to-[#262654] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <DollarSign className="w-6 h-6 text-[#06B6D4]" />
                <span className="text-white/70 text-sm">
                  Monthly Revenue Increase
                </span>
              </div>
              <div className="text-3xl font-black text-white">
                £{results.monthlyIncrease.toLocaleString()}
              </div>
            </div>

            {/* Annual Increase */}
            <div className="bg-linear-to-br from-[#1a1a3e] to-[#262654] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-6 h-6 text-[#9333EA]" />
                <span className="text-white/70 text-sm">
                  Annual Revenue Increase
                </span>
              </div>
              <div className="text-3xl font-black text-white">
                £{results.annualIncrease.toLocaleString()}
              </div>
            </div>

            {/* Payback Period */}
            <div className="bg-linear-to-br from-[#1a1a3e] to-[#262654] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-6 h-6 text-[#F59E0B]" />
                <span className="text-white/70 text-sm">
                  Investment Payback Period
                </span>
              </div>
              <div className="text-3xl font-black text-white">
                {results.paybackMonths} months
              </div>
            </div>

            {/* CTA */}
            <div className="bg-linear-to-r from-[#9333EA]/20 to-[#06B6D4]/20 border border-[#9333EA]/30 rounded-2xl p-6">
              <p className="text-white/90 mb-4">
                These are{" "}
                <span className="font-bold">conservative estimates</span> based
                on our average client results. Your actual ROI could be higher!
              </p>
              <a
                href="/book-consultation"
                className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-xl font-bold hover:scale-105 transition-transform w-full justify-center"
              >
                Get Custom ROI Analysis
                <ArrowRight className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
