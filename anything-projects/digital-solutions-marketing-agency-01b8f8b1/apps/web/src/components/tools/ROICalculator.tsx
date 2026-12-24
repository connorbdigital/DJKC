// @ts-nocheck
"use client";
import { useState } from "react";
import {
  Calculator,
  TrendingUp,
  DollarSign,
  Clock,
  ArrowRight,
} from "lucide-react";

export default function ROICalculator() {
  const [inputs, setInputs] = useState({
    monthlyRevenue: 10000,
    currentConversion: 2,
    averageOrderValue: 100,
    monthlyVisitors: 5000,
    hoursSpentManually: 20,
    hourlyRate: 50,
  });

  const [selectedService, setSelectedService] = useState("website");

  const services = {
    website: {
      name: "Custom Website",
      cost: 2495,
      conversionIncrease: 3, // percentage points
      timelineDays: 21,
    },
    ecommerce: {
      name: "E-Commerce Store",
      cost: 4995,
      conversionIncrease: 4,
      timelineDays: 35,
    },
    ai: {
      name: "AI Automation",
      cost: 6995,
      hoursSaved: 15, // per month
      timelineDays: 28,
    },
    mobileApp: {
      name: "Mobile App",
      cost: 14995,
      conversionIncrease: 5,
      timelineDays: 56,
    },
    seo: {
      name: "SEO & Marketing",
      cost: 1795,
      recurring: true,
      trafficIncrease: 50, // percentage
      timelineDays: 90,
    },
  };

  const service = services[selectedService];

  // Calculate ROI
  const calculateROI = () => {
    let monthlyGain = 0;
    let oneTimeCost = service.recurring ? 0 : service.cost;
    let monthlyCost = service.recurring ? service.cost : 0;

    if (service.conversionIncrease) {
      const newConversion =
        inputs.currentConversion + service.conversionIncrease;
      const currentMonthlyOrders =
        (inputs.monthlyVisitors * inputs.currentConversion) / 100;
      const newMonthlyOrders = (inputs.monthlyVisitors * newConversion) / 100;
      const additionalOrders = newMonthlyOrders - currentMonthlyOrders;
      monthlyGain = additionalOrders * inputs.averageOrderValue;
    }

    if (service.hoursSaved) {
      monthlyGain += service.hoursSaved * inputs.hourlyRate;
    }

    if (service.trafficIncrease) {
      const additionalVisitors =
        (inputs.monthlyVisitors * service.trafficIncrease) / 100;
      const additionalOrders =
        (additionalVisitors * inputs.currentConversion) / 100;
      monthlyGain = additionalOrders * inputs.averageOrderValue;
    }

    const yearlyGain = monthlyGain * 12;
    const yearlyCost = oneTimeCost + monthlyCost * 12;
    const netGain = yearlyGain - yearlyCost;
    const roiPercentage = ((netGain / yearlyCost) * 100).toFixed(0);
    const breakEvenMonths = Math.ceil(oneTimeCost / monthlyGain);

    return {
      monthlyGain,
      yearlyGain,
      yearlyCost,
      netGain,
      roiPercentage,
      breakEvenMonths: isFinite(breakEvenMonths) ? breakEvenMonths : 0,
    };
  };

  const results = calculateROI();

  return (
    <div className="bg-linear-to-br from-[#0a0a1e] to-[#1a1a3e] border border-white/10 rounded-3xl p-6 sm:p-8 md:p-10">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center">
          <Calculator size={24} className="text-white" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            ROI Calculator
          </h2>
          <p className="text-white/70 text-sm">
            See your potential return on investment
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left: Inputs */}
        <div className="space-y-4">
          <h3 className="text-white font-bold text-lg mb-4">
            Your Business Metrics
          </h3>

          {/* Service Selection */}
          <div>
            <label className="text-white/80 text-sm mb-2 block">
              Select Service
            </label>
            <select
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-hidden focus:border-[#9333EA]"
            >
              {Object.entries(services).map(([key, service]) => (
                <option key={key} value={key} className="bg-[#0a0a1e]">
                  {service.name} - £{service.cost.toLocaleString()}
                  {service.recurring ? "/mo" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Monthly Revenue */}
          <div>
            <label className="text-white/80 text-sm mb-2 block">
              Monthly Revenue (£)
            </label>
            <input
              type="number"
              value={inputs.monthlyRevenue}
              onChange={(e) =>
                setInputs({ ...inputs, monthlyRevenue: Number(e.target.value) })
              }
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-hidden focus:border-[#9333EA]"
            />
          </div>

          {/* Current Conversion Rate */}
          <div>
            <label className="text-white/80 text-sm mb-2 block">
              Current Conversion Rate (%)
            </label>
            <input
              type="number"
              step="0.1"
              value={inputs.currentConversion}
              onChange={(e) =>
                setInputs({
                  ...inputs,
                  currentConversion: Number(e.target.value),
                })
              }
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-hidden focus:border-[#9333EA]"
            />
          </div>

          {/* Average Order Value */}
          <div>
            <label className="text-white/80 text-sm mb-2 block">
              Average Order Value (£)
            </label>
            <input
              type="number"
              value={inputs.averageOrderValue}
              onChange={(e) =>
                setInputs({
                  ...inputs,
                  averageOrderValue: Number(e.target.value),
                })
              }
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-hidden focus:border-[#9333EA]"
            />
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
                  monthlyVisitors: Number(e.target.value),
                })
              }
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-hidden focus:border-[#9333EA]"
            />
          </div>
        </div>

        {/* Right: Results */}
        <div>
          <h3 className="text-white font-bold text-lg mb-4">
            Your Projected ROI
          </h3>

          <div className="space-y-4">
            {/* Monthly Gain */}
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/80 text-sm">
                  Monthly Additional Revenue
                </span>
                <DollarSign size={20} className="text-green-400" />
              </div>
              <div className="text-3xl font-black text-green-400">
                £{results.monthlyGain.toLocaleString()}
              </div>
            </div>

            {/* Yearly Gain */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/80 text-sm">
                  Yearly Additional Revenue
                </span>
                <TrendingUp size={20} className="text-blue-400" />
              </div>
              <div className="text-3xl font-black text-blue-400">
                £{results.yearlyGain.toLocaleString()}
              </div>
            </div>

            {/* Net Gain */}
            <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/80 text-sm">
                  Net Profit (Year 1)
                </span>
                <Calculator size={20} className="text-purple-400" />
              </div>
              <div className="text-3xl font-black text-purple-400">
                £{results.netGain.toLocaleString()}
              </div>
            </div>

            {/* ROI Percentage */}
            <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-semibold">
                  Return on Investment
                </span>
                <TrendingUp size={20} className="text-white" />
              </div>
              <div className="text-5xl font-black text-white">
                {results.roiPercentage}%
              </div>
              <div className="text-white/80 text-sm mt-2">
                Break even in {results.breakEvenMonths} month
                {results.breakEvenMonths !== 1 ? "s" : ""}
              </div>
            </div>

            {/* CTA */}
            <a
              href="/book-consultation"
              className="w-full flex items-center justify-center gap-2 bg-white text-[#0a0a1e] px-6 py-4 rounded-xl font-bold hover:bg-white/90 transition-all shadow-xl"
            >
              <span>Get This ROI - Book Free Consultation</span>
              <ArrowRight size={20} />
            </a>

            <p className="text-white/50 text-xs text-center">
              * Results based on industry averages. Actual results may vary.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
