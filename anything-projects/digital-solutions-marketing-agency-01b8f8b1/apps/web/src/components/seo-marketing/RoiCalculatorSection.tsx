// @ts-nocheck
"use client";
import { useState } from "react";
import { CheckCircle, Calendar } from "lucide-react";

export default function RoiCalculatorSection() {
  const [roiInputs, setRoiInputs] = useState({
    monthlyTraffic: 1000,
    conversionRate: 2,
    averageOrderValue: 50,
    expectedGrowth: 200,
  });

  const calculateROI = () => {
    const currentRevenue =
      roiInputs.monthlyTraffic *
      (roiInputs.conversionRate / 100) *
      roiInputs.averageOrderValue;
    const projectedTraffic =
      roiInputs.monthlyTraffic * (1 + roiInputs.expectedGrowth / 100);
    const projectedRevenue =
      projectedTraffic *
      (roiInputs.conversionRate / 100) *
      roiInputs.averageOrderValue;
    const additionalRevenue = projectedRevenue - currentRevenue;

    return {
      current: Math.round(currentRevenue),
      projected: Math.round(projectedRevenue),
      additional: Math.round(additionalRevenue),
      annual: Math.round(additionalRevenue * 12),
    };
  };

  const roiResults = calculateROI();

  return (
    <section id="roi-calculator" className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Calculate Your
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Marketing ROI
            </span>
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            See how much additional revenue you could generate with improved
            SEO and marketing
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Calculator Inputs */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <h3 className="text-xl font-bold text-white mb-6">
              Enter Your Current Metrics
            </h3>

            <div className="space-y-6">
              <div>
                <label className="block text-white font-semibold mb-2">
                  Monthly Website Traffic
                </label>
                <input
                  type="number"
                  value={roiInputs.monthlyTraffic}
                  onChange={(e) =>
                    setRoiInputs((prev) => ({
                      ...prev,
                      monthlyTraffic: parseInt(e.target.value) || 0,
                    }))
                  }
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  placeholder="1000"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-2">
                  Conversion Rate (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={roiInputs.conversionRate}
                  onChange={(e) =>
                    setRoiInputs((prev) => ({
                      ...prev,
                      conversionRate: parseFloat(e.target.value) || 0,
                    }))
                  }
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  placeholder="2.0"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-2">
                  Average Order Value (£)
                </label>
                <input
                  type="number"
                  value={roiInputs.averageOrderValue}
                  onChange={(e) =>
                    setRoiInputs((prev) => ({
                      ...prev,
                      averageOrderValue: parseInt(e.target.value) || 0,
                    }))
                  }
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  placeholder="50"
                />
              </div>

              <div>
                <label className="block text-white font-semibold mb-2">
                  Expected Traffic Growth (%)
                </label>
                <input
                  type="range"
                  min="50"
                  max="500"
                  step="25"
                  value={roiInputs.expectedGrowth}
                  onChange={(e) =>
                    setRoiInputs((prev) => ({
                      ...prev,
                      expectedGrowth: parseInt(e.target.value),
                    }))
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-white/60 text-sm mt-2">
                  <span>50%</span>
                  <span className="font-semibold text-[#9333EA]">
                    {roiInputs.expectedGrowth}%
                  </span>
                  <span>500%</span>
                </div>
              </div>
            </div>
          </div>

          {/* ROI Results */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <h3 className="text-xl font-bold text-white mb-6">
              Projected Results
            </h3>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white mb-1">
                    £{roiResults.current.toLocaleString()}
                  </div>
                  <div className="text-white/60 text-sm">
                    Current Monthly Revenue
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-1">
                    £{roiResults.projected.toLocaleString()}
                  </div>
                  <div className="text-white/60 text-sm">
                    Projected Monthly Revenue
                  </div>
                </div>
              </div>

              <div className="border-t border-white/20 pt-6">
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold text-green-400 mb-2">
                    £{roiResults.additional.toLocaleString()}
                  </div>
                  <div className="text-white/80">
                    Additional Monthly Revenue
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-4xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-2">
                    £{roiResults.annual.toLocaleString()}
                  </div>
                  <div className="text-white/80 font-semibold">
                    Annual Revenue Increase
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-6 border-t border-white/20">
                <div className="flex items-center space-x-2">
                  <CheckCircle size={16} className="text-green-400" />
                  <span className="text-white/80 text-sm">
                    Increased organic traffic
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle size={16} className="text-green-400" />
                  <span className="text-white/80 text-sm">
                    Higher search rankings
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle size={16} className="text-green-400" />
                  <span className="text-white/80 text-sm">
                    More qualified leads
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle size={16} className="text-green-400" />
                  <span className="text-white/80 text-sm">
                    Improved conversion rates
                  </span>
                </div>
              </div>

              <button className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 flex items-center justify-center space-x-2">
                <Calendar size={20} />
                <span>Get Marketing Strategy</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
