// @ts-nocheck
"use client";

import { useState } from "react";
import { TrendingUp, DollarSign, Users, Zap } from "lucide-react";

export default function ROICalculator() {
  const [inputs, setInputs] = useState({
    monthlyRevenue: 50000,
    conversionRate: 2,
    averageOrderValue: 100,
    monthlyVisitors: 10000,
    projectCost: 5000,
  });

  const calculateROI = () => {
    const currentMonthlyOrders =
      (inputs.monthlyVisitors * inputs.conversionRate) / 100;
    const currentMonthlyRevenue =
      currentMonthlyOrders * inputs.averageOrderValue;

    // Estimated improvements from new website
    const estimatedConversionIncrease = 50; // 50% improvement
    const newConversionRate =
      inputs.conversionRate * (1 + estimatedConversionIncrease / 100);
    const newMonthlyOrders = (inputs.monthlyVisitors * newConversionRate) / 100;
    const newMonthlyRevenue = newMonthlyOrders * inputs.averageOrderValue;

    const monthlyIncrease = newMonthlyRevenue - currentMonthlyRevenue;
    const annualIncrease = monthlyIncrease * 12;
    const roi =
      ((annualIncrease - inputs.projectCost) / inputs.projectCost) * 100;
    const paybackMonths = inputs.projectCost / monthlyIncrease;

    return {
      currentMonthlyRevenue,
      newMonthlyRevenue,
      monthlyIncrease,
      annualIncrease,
      roi,
      paybackMonths,
      threeYearValue: annualIncrease * 3,
    };
  };

  const results = calculateROI();

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] rounded-2xl p-8 border border-white/20">
      <h2 className="text-3xl font-bold text-white mb-2">ROI Calculator</h2>
      <p className="text-white/70 mb-8">
        See the potential return on your web development investment
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Inputs */}
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-white mb-4">
            Your Current Metrics
          </h3>

          {/* Monthly Revenue */}
          <div>
            <label className="text-white/80 text-sm mb-2 block">
              Current Monthly Revenue
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50">
                £
              </span>
              <input
                type="number"
                value={inputs.monthlyRevenue}
                onChange={(e) =>
                  setInputs({
                    ...inputs,
                    monthlyRevenue: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full bg-white/10 border border-white/20 rounded-xl pl-8 pr-4 py-3 text-white focus:outline-hidden focus:border-[#9333EA] focus:ring-2 focus:ring-[#9333EA]/50"
              />
            </div>
          </div>

          {/* Conversion Rate */}
          <div>
            <label className="text-white/80 text-sm mb-2 block">
              Conversion Rate (%)
            </label>
            <input
              type="number"
              step="0.1"
              value={inputs.conversionRate}
              onChange={(e) =>
                setInputs({
                  ...inputs,
                  conversionRate: parseFloat(e.target.value) || 0,
                })
              }
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-hidden focus:border-[#9333EA] focus:ring-2 focus:ring-[#9333EA]/50"
            />
          </div>

          {/* Average Order Value */}
          <div>
            <label className="text-white/80 text-sm mb-2 block">
              Average Order Value
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50">
                £
              </span>
              <input
                type="number"
                value={inputs.averageOrderValue}
                onChange={(e) =>
                  setInputs({
                    ...inputs,
                    averageOrderValue: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full bg-white/10 border border-white/20 rounded-xl pl-8 pr-4 py-3 text-white focus:outline-hidden focus:border-[#9333EA] focus:ring-2 focus:ring-[#9333EA]/50"
              />
            </div>
          </div>

          {/* Monthly Visitors */}
          <div>
            <label className="text-white/80 text-sm mb-2 block">
              Monthly Website Visitors
            </label>
            <input
              type="number"
              value={inputs.monthlyVisitors}
              onChange={(e) =>
                setInputs({
                  ...inputs,
                  monthlyVisitors: parseFloat(e.target.value) || 0,
                })
              }
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-hidden focus:border-[#9333EA] focus:ring-2 focus:ring-[#9333EA]/50"
            />
          </div>

          {/* Project Cost */}
          <div>
            <label className="text-white/80 text-sm mb-2 block">
              Estimated Project Cost
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50">
                £
              </span>
              <input
                type="number"
                value={inputs.projectCost}
                onChange={(e) =>
                  setInputs({
                    ...inputs,
                    projectCost: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full bg-white/10 border border-white/20 rounded-xl pl-8 pr-4 py-3 text-white focus:outline-hidden focus:border-[#9333EA] focus:ring-2 focus:ring-[#9333EA]/50"
              />
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-white mb-4">
            Projected Results
          </h3>

          {/* ROI Percentage */}
          <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/40 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="text-[#9333EA]" size={24} />
              <span className="text-white/80">Return on Investment</span>
            </div>
            <div className="text-4xl font-bold text-white mb-1">
              {results.roi.toFixed(0)}%
            </div>
            <div className="text-white/60 text-sm">Over 12 months</div>
          </div>

          {/* Monthly Increase */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="text-green-400" size={24} />
              <span className="text-white/80">Monthly Revenue Increase</span>
            </div>
            <div className="text-3xl font-bold text-white">
              {formatCurrency(results.monthlyIncrease)}
            </div>
          </div>

          {/* Annual Increase */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Zap className="text-yellow-400" size={24} />
              <span className="text-white/80">Annual Revenue Increase</span>
            </div>
            <div className="text-3xl font-bold text-white">
              {formatCurrency(results.annualIncrease)}
            </div>
          </div>

          {/* Payback Period */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Users className="text-blue-400" size={24} />
              <span className="text-white/80">Payback Period</span>
            </div>
            <div className="text-3xl font-bold text-white">
              {results.paybackMonths.toFixed(1)} months
            </div>
          </div>

          {/* 3-Year Value */}
          <div className="bg-linear-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="text-green-400" size={24} />
              <span className="text-white/80">3-Year Value</span>
            </div>
            <div className="text-3xl font-bold text-white">
              {formatCurrency(results.threeYearValue)}
            </div>
            <div className="text-green-300 text-sm mt-2">
              Additional revenue potential
            </div>
          </div>

          {/* Disclaimer */}
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
            <p className="text-yellow-200/80 text-xs leading-relaxed">
              ⚠️ These calculations are estimates based on industry averages.
              Actual results may vary. We typically see 30-100% improvement in
              conversion rates with our custom web solutions.
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="mt-8 text-center">
        <a
          href="/book-consultation"
          className="inline-block bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all"
        >
          Book Free Consultation to Discuss Your ROI
        </a>
      </div>
    </div>
  );
}
