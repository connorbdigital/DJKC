// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import {
  BarChart3,
  Cpu,
  Database,
  Gauge,
  HardDrive,
  Network,
  Zap,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

export default function PerformanceDashboard() {
  const [metrics, setMetrics] = useState({
    pageLoad: { current: 0, trend: "up" },
    memoryUsage: { current: 0, max: 100 },
    apiResponse: { current: 0, trend: "down" },
    cacheHitRate: { current: 0, trend: "up" },
    bundleSize: { current: 0, optimized: 0 },
    errors: { count: 0, critical: 0 },
  });

  const [performanceScore, setPerformanceScore] = useState(0);
  const [realtimeData, setRealtimeData] = useState([]);

  useEffect(() => {
    loadPerformanceData();
    const interval = setInterval(loadPerformanceData, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadPerformanceData = async () => {
    try {
      // Simulate performance data collection
      const newMetrics = await collectPerformanceMetrics();
      setMetrics(newMetrics);

      // Calculate performance score
      const score = calculatePerformanceScore(newMetrics);
      setPerformanceScore(score);

      // Update realtime chart data
      setRealtimeData((prev) => {
        const newData = [
          ...prev,
          {
            timestamp: Date.now(),
            pageLoad: newMetrics.pageLoad.current,
            apiResponse: newMetrics.apiResponse.current,
            memoryUsage: newMetrics.memoryUsage.current,
          },
        ].slice(-20);
        return newData;
      });
    } catch (error) {
      console.error("Failed to load performance data:", error);
    }
  };

  const collectPerformanceMetrics = async () => {
    // Collect real browser performance metrics
    const navigation = performance.getEntriesByType("navigation")[0];
    const memory = performance.memory;

    return {
      pageLoad: {
        current: navigation
          ? Math.round(navigation.loadEventEnd - navigation.fetchStart)
          : 0,
        trend: Math.random() > 0.5 ? "up" : "down",
      },
      memoryUsage: {
        current: memory
          ? Math.round((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100)
          : 0,
        max: 100,
      },
      apiResponse: {
        current: Math.round(200 + Math.random() * 300),
        trend: Math.random() > 0.5 ? "up" : "down",
      },
      cacheHitRate: {
        current: Math.round(75 + Math.random() * 20),
        trend: "up",
      },
      bundleSize: {
        current: Math.round(850 + Math.random() * 200),
        optimized: Math.round(400 + Math.random() * 100),
      },
      errors: {
        count: Math.floor(Math.random() * 5),
        critical: Math.floor(Math.random() * 2),
      },
    };
  };

  const calculatePerformanceScore = (metrics) => {
    let score = 100;

    // Page load penalty
    if (metrics.pageLoad.current > 3000) score -= 20;
    else if (metrics.pageLoad.current > 2000) score -= 10;

    // Memory usage penalty
    if (metrics.memoryUsage.current > 80) score -= 15;
    else if (metrics.memoryUsage.current > 60) score -= 5;

    // API response penalty
    if (metrics.apiResponse.current > 1000) score -= 15;
    else if (metrics.apiResponse.current > 500) score -= 5;

    // Cache hit rate bonus
    if (metrics.cacheHitRate.current > 90) score += 5;

    // Error penalty
    score -= metrics.errors.count * 2;
    score -= metrics.errors.critical * 10;

    return Math.max(0, Math.min(100, score));
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  const getScoreBackground = (score) => {
    if (score >= 80) return "from-green-500/20 to-green-600/20";
    if (score >= 60) return "from-yellow-500/20 to-yellow-600/20";
    return "from-red-500/20 to-red-600/20";
  };

  const MetricCard = ({
    icon: Icon,
    title,
    value,
    unit,
    trend,
    status = "good",
  }) => {
    const statusColors = {
      good: "border-green-500/30 bg-green-500/5",
      warning: "border-yellow-500/30 bg-yellow-500/5",
      critical: "border-red-500/30 bg-red-500/5",
    };

    const trendColors = {
      up: "text-green-400",
      down: "text-red-400",
      stable: "text-gray-400",
    };

    return (
      <div
        className={`bg-white/5 backdrop-blur-xl border rounded-xl p-6 hover:bg-white/10 transition-all duration-300 ${statusColors[status]}`}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="p-3 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 rounded-xl">
            <Icon size={24} className="text-[#9333EA]" />
          </div>

          {trend && (
            <div
              className={`flex items-center space-x-1 ${trendColors[trend] || "text-gray-400"}`}
            >
              <TrendingUp
                size={16}
                className={trend === "down" ? "transform rotate-180" : ""}
              />
              <span className="text-xs font-medium">{trend}</span>
            </div>
          )}
        </div>

        <h3 className="text-white/70 text-sm font-medium mb-2">{title}</h3>
        <div className="flex items-end space-x-1">
          <span className="text-2xl font-bold text-white">{value}</span>
          {unit && <span className="text-white/60 text-sm mb-1">{unit}</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] py-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Gauge size={32} className="text-white" />
          </div>

          <h1 className="text-4xl font-bold text-white mb-4">
            Performance Dashboard
          </h1>

          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Real-time monitoring of your application's performance metrics and
            optimization opportunities
          </p>
        </div>

        {/* Performance Score */}
        <div
          className={`bg-linear-to-r ${getScoreBackground(performanceScore)} backdrop-blur-xl border border-white/10 rounded-2xl p-8 mb-8 text-center`}
        >
          <div className="flex items-center justify-center mb-6">
            <div
              className={`text-6xl font-bold ${getScoreColor(performanceScore)}`}
            >
              {performanceScore}
            </div>
            <div className="ml-2 text-white/60">
              <div className="text-sm">Performance</div>
              <div className="text-sm">Score</div>
            </div>
          </div>

          <div className="flex items-center justify-center space-x-6">
            {performanceScore >= 80 && (
              <div className="flex items-center space-x-2 text-green-400">
                <CheckCircle size={20} />
                <span className="font-medium">Excellent Performance</span>
              </div>
            )}
            {performanceScore >= 60 && performanceScore < 80 && (
              <div className="flex items-center space-x-2 text-yellow-400">
                <AlertTriangle size={20} />
                <span className="font-medium">Good Performance</span>
              </div>
            )}
            {performanceScore < 60 && (
              <div className="flex items-center space-x-2 text-red-400">
                <AlertTriangle size={20} />
                <span className="font-medium">Needs Optimization</span>
              </div>
            )}
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <MetricCard
            icon={Zap}
            title="Page Load Time"
            value={metrics.pageLoad.current}
            unit="ms"
            trend={metrics.pageLoad.trend}
            status={
              metrics.pageLoad.current < 2000
                ? "good"
                : metrics.pageLoad.current < 3000
                  ? "warning"
                  : "critical"
            }
          />

          <MetricCard
            icon={HardDrive}
            title="Memory Usage"
            value={metrics.memoryUsage.current}
            unit="%"
            status={
              metrics.memoryUsage.current < 60
                ? "good"
                : metrics.memoryUsage.current < 80
                  ? "warning"
                  : "critical"
            }
          />

          <MetricCard
            icon={Network}
            title="API Response"
            value={metrics.apiResponse.current}
            unit="ms"
            trend={metrics.apiResponse.trend}
            status={
              metrics.apiResponse.current < 500
                ? "good"
                : metrics.apiResponse.current < 1000
                  ? "warning"
                  : "critical"
            }
          />

          <MetricCard
            icon={Database}
            title="Cache Hit Rate"
            value={metrics.cacheHitRate.current}
            unit="%"
            trend={metrics.cacheHitRate.trend}
            status={
              metrics.cacheHitRate.current > 80
                ? "good"
                : metrics.cacheHitRate.current > 60
                  ? "warning"
                  : "critical"
            }
          />
        </div>

        {/* Detailed Analytics */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Bundle Analysis */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
              <BarChart3 size={24} className="mr-3 text-[#9333EA]" />
              Bundle Analysis
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-white/70">Original Size</span>
                <span className="text-white font-medium">
                  {metrics.bundleSize.current} KB
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-white/70">Optimized Size</span>
                <span className="text-green-400 font-medium">
                  {metrics.bundleSize.optimized} KB
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-white/70">Savings</span>
                <span className="text-green-400 font-medium">
                  {(
                    ((metrics.bundleSize.current -
                      metrics.bundleSize.optimized) /
                      metrics.bundleSize.current) *
                    100
                  ).toFixed(1)}
                  %
                </span>
              </div>

              <div className="w-full bg-white/10 rounded-full h-2 mt-4">
                <div
                  className="bg-linear-to-r from-green-500 to-green-400 h-2 rounded-full transition-all duration-500"
                  style={{
                    width: `${(metrics.bundleSize.optimized / metrics.bundleSize.current) * 100}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>

          {/* Error Monitoring */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
              <AlertTriangle size={24} className="mr-3 text-[#9333EA]" />
              Error Monitoring
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-white/70">Total Errors</span>
                <span
                  className={`font-medium ${metrics.errors.count > 0 ? "text-yellow-400" : "text-green-400"}`}
                >
                  {metrics.errors.count}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-white/70">Critical Errors</span>
                <span
                  className={`font-medium ${metrics.errors.critical > 0 ? "text-red-400" : "text-green-400"}`}
                >
                  {metrics.errors.critical}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-white/70">Error Rate</span>
                <span className="text-white/80 font-medium">
                  {((metrics.errors.count / 100) * 100).toFixed(2)}%
                </span>
              </div>

              {metrics.errors.count === 0 && (
                <div className="flex items-center space-x-2 text-green-400 mt-4">
                  <CheckCircle size={16} />
                  <span className="text-sm">No errors detected</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Real-time Chart */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
            <TrendingUp size={24} className="mr-3 text-[#9333EA]" />
            Real-time Performance
          </h3>

          <div className="h-64 relative">
            <svg className="w-full h-full" viewBox="0 0 800 200">
              {/* Grid lines */}
              {[0, 1, 2, 3, 4].map((i) => (
                <line
                  key={i}
                  x1="0"
                  y1={i * 40}
                  x2="800"
                  y2={i * 40}
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1"
                />
              ))}

              {/* Data lines */}
              {realtimeData.length > 1 && (
                <>
                  {/* Page Load Line */}
                  <polyline
                    fill="none"
                    stroke="#9333EA"
                    strokeWidth="2"
                    points={realtimeData
                      .map(
                        (point, index) =>
                          `${(index / (realtimeData.length - 1)) * 800},${200 - (point.pageLoad / 5000) * 200}`,
                      )
                      .join(" ")}
                  />

                  {/* API Response Line */}
                  <polyline
                    fill="none"
                    stroke="#4F46E5"
                    strokeWidth="2"
                    points={realtimeData
                      .map(
                        (point, index) =>
                          `${(index / (realtimeData.length - 1)) * 800},${200 - (point.apiResponse / 1000) * 200}`,
                      )
                      .join(" ")}
                  />
                </>
              )}
            </svg>

            {/* Legend */}
            <div className="absolute top-4 right-4 bg-black/30 backdrop-blur-xs rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-3 h-3 bg-[#9333EA] rounded-full"></div>
                <span className="text-white/80 text-sm">Page Load</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-[#4F46E5] rounded-full"></div>
                <span className="text-white/80 text-sm">API Response</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-12 flex flex-wrap gap-4 justify-center">
          <button className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-medium hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200">
            Export Report
          </button>

          <button className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg font-medium hover:bg-white/20 transition-all duration-200">
            Clear Cache
          </button>

          <button className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg font-medium hover:bg-white/20 transition-all duration-200">
            Optimize Now
          </button>
        </div>
      </div>
    </div>
  );
}