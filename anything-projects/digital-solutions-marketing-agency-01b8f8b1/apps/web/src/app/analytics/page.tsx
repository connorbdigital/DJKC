// @ts-nocheck
"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  AreaChart,
  Area,
} from "recharts";
import {
  Users,
  Calendar,
  MessageSquare,
  DollarSign,
  Activity,
  Target,
  Briefcase,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

// Import reusable components
import LoadingCard from "@/components/common/LoadingCard";
import StatCard from "@/components/common/StatCard";

const COLORS = [
  "#9333EA",
  "#4F46E5",
  "#06B6D4",
  "#10B981",
  "#F59E0B",
  "#EF4444",
];

function ChartContainer({ title, children, className = "" }) {
  return (
    <div
      className={`bg-white rounded-xl shadow-xs border border-gray-200 p-6 ${className}`}
    >
      <h3 className="text-lg font-semibold text-gray-900 mb-6">{title}</h3>
      {children}
    </div>
  );
}

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("7d");

  const {
    data: analytics,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["analytics", "overview"],
    queryFn: async () => {
      const response = await fetch("/api/analytics/overview");
      if (!response.ok) {
        throw new Error("Failed to fetch analytics");
      }
      return response.json();
    },
  });

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-800 mb-2">
              Error Loading Analytics
            </h2>
            <p className="text-red-600">
              Failed to load analytics data. Please try again later.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-xs border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Analytics Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                Track your business performance and insights
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-purple-500"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {isLoading ? (
            <>
              <LoadingCard />
              <LoadingCard />
              <LoadingCard />
              <LoadingCard />
            </>
          ) : (
            <>
              <StatCard
                title="Total Bookings"
                value={analytics?.overview?.bookings?.total || 0}
                change={analytics?.overview?.bookings?.growth}
                trend={
                  analytics?.overview?.bookings?.growth >= 0 ? "up" : "down"
                }
                icon={Calendar}
              />
              <StatCard
                title="Active Projects"
                value={analytics?.overview?.projects?.active || 0}
                icon={Briefcase}
              />
              <StatCard
                title="Total Teams"
                value={analytics?.overview?.teams?.total || 0}
                icon={Users}
              />
              <StatCard
                title="Average Budget"
                value={analytics?.overview?.projects?.avgBudget || 0}
                prefix="$"
                icon={DollarSign}
              />
            </>
          )}
        </div>

        {/* Secondary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {isLoading ? (
            <>
              <LoadingCard />
              <LoadingCard />
              <LoadingCard />
              <LoadingCard />
            </>
          ) : (
            <>
              <StatCard
                title="Confirmed Bookings"
                value={analytics?.overview?.bookings?.confirmed || 0}
                icon={CheckCircle}
              />
              <StatCard
                title="Pending Bookings"
                value={analytics?.overview?.bookings?.pending || 0}
                icon={Clock}
              />
              <StatCard
                title="Active Conversations"
                value={analytics?.overview?.activity?.conversations || 0}
                icon={MessageSquare}
              />
              <StatCard
                title="Completed Projects"
                value={analytics?.overview?.projects?.completed || 0}
                icon={Target}
              />
            </>
          )}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Booking Trends */}
          <ChartContainer title="Booking Trends (Last 7 Days)">
            {isLoading ? (
              <div className="h-64 bg-gray-100 rounded-sm animate-pulse"></div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={analytics?.trends?.bookings || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) =>
                      new Date(value).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    }
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    labelFormatter={(value) =>
                      new Date(value).toLocaleDateString()
                    }
                    formatter={(value, name) => [
                      value,
                      name === "total" ? "Total Bookings" : "Confirmed",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stackId="1"
                    stroke="#9333EA"
                    fill="#9333EA"
                    fillOpacity={0.3}
                  />
                  <Area
                    type="monotone"
                    dataKey="confirmed"
                    stackId="2"
                    stroke="#10B981"
                    fill="#10B981"
                    fillOpacity={0.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </ChartContainer>

          {/* Service Popularity */}
          <ChartContainer title="Most Popular Services">
            {isLoading ? (
              <div className="h-64 bg-gray-100 rounded-sm animate-pulse"></div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics?.services || []}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percentage }) => `${name}: ${percentage}%`}
                    labelLine={false}
                  >
                    {(analytics?.services || []).map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name, props) => [value, "Bookings"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartContainer>
        </div>

        {/* Team Distribution */}
        <ChartContainer title="Team Plan Distribution" className="mb-8">
          {isLoading ? (
            <div className="h-64 bg-gray-100 rounded-sm animate-pulse"></div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={[
                  {
                    name: "Starter",
                    value: analytics?.overview?.teams?.starter || 0,
                  },
                  {
                    name: "Professional",
                    value: analytics?.overview?.teams?.professional || 0,
                  },
                  {
                    name: "Enterprise",
                    value: analytics?.overview?.teams?.enterprise || 0,
                  },
                ]}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#9333EA" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartContainer>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-linear-to-br from-purple-500 to-blue-600 rounded-xl p-6 text-white">
            <Activity size={32} className="mb-4" />
            <h3 className="text-lg font-semibold mb-2">Activity This Month</h3>
            <p className="text-3xl font-bold">
              {analytics?.overview?.activity?.messages || 0}
            </p>
            <p className="text-purple-100 text-sm">Total Messages Sent</p>
          </div>

          <div className="bg-linear-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white">
            <Target size={32} className="mb-4" />
            <h3 className="text-lg font-semibold mb-2">Conversion Rate</h3>
            <p className="text-3xl font-bold">
              {analytics?.overview?.bookings?.total > 0
                ? Math.round(
                    (analytics.overview.bookings.confirmed /
                      analytics.overview.bookings.total) *
                      100,
                  )
                : 0}
              %
            </p>
            <p className="text-green-100 text-sm">Bookings to Confirmed</p>
          </div>

          <div className="bg-linear-to-br from-orange-500 to-red-600 rounded-xl p-6 text-white">
            <DollarSign size={32} className="mb-4" />
            <h3 className="text-lg font-semibold mb-2">Revenue Potential</h3>
            <p className="text-3xl font-bold">
              $
              {(
                (analytics?.overview?.projects?.avgBudget || 0) *
                (analytics?.overview?.bookings?.confirmed || 0)
              ).toLocaleString()}
            </p>
            <p className="text-orange-100 text-sm">Estimated Value</p>
          </div>
        </div>
      </div>
    </div>
  );
}
