// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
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
  RadialBarChart,
  RadialBar
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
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
  Download,
  Filter,
  Bell,
  Settings,
  ZoomIn,
  Eye,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  FileText,
  BarChart3,
  Zap
} from "lucide-react";

const COLORS = ['#9333EA', '#4F46E5', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#F97316'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

function StatCard({ title, value, change, icon: Icon, trend, prefix = "", suffix = "", alert = false, target = null }) {
  const isPositive = trend === 'up';
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;
  const isAtTarget = target && value >= target;
  
  return (
    <div className={`bg-white rounded-xl shadow-xs border p-6 hover:shadow-md transition-all relative ${
      alert ? 'border-red-300 bg-red-50' : 'border-gray-200'
    }`}>
      {alert && (
        <div className="absolute -top-2 -right-2">
          <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center animate-pulse">
            <Bell size={12} className="text-white" />
          </div>
        </div>
      )}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
          </p>
          {target && (
            <div className={`flex items-center mt-1 ${isAtTarget ? 'text-green-600' : 'text-gray-500'}`}>
              <Target size={12} className="mr-1" />
              <span className="text-xs">Target: {prefix}{target.toLocaleString()}{suffix}</span>
            </div>
          )}
          {change !== undefined && (
            <div className={`flex items-center mt-2 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              <TrendIcon size={16} className="mr-1" />
              <span className="text-sm font-medium">{Math.abs(change).toFixed(1)}%</span>
              <span className="text-gray-500 text-sm ml-1">vs previous period</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg bg-linear-to-br from-purple-500 to-blue-600`}>
          <Icon size={24} className="text-white" />
        </div>
      </div>
    </div>
  );
}

function HeatmapChart({ data, width = 800, height = 200 }) {
  const maxValue = Math.max(...(data.length > 0 ? data.map(d => d.bookings) : [1]));
  
  return (
    <div className="w-full">
      <div className="grid grid-cols-24 gap-1 mb-2">
        {HOURS.map(hour => (
          <div key={hour} className="text-xs text-gray-500 text-center">
            {hour % 6 === 0 ? hour : ''}
          </div>
        ))}
      </div>
      {DAYS.map((day, dayIndex) => (
        <div key={day} className="flex items-center mb-1">
          <div className="w-12 text-xs text-gray-600 mr-2">{day}</div>
          <div className="grid grid-cols-24 gap-1 flex-1">
            {HOURS.map(hour => {
              const point = data.find(d => d.dayOfWeek === dayIndex && d.hour === hour);
              const intensity = point ? (point.bookings / maxValue) : 0;
              const opacity = Math.max(0.1, intensity);
              
              return (
                <div
                  key={`${dayIndex}-${hour}`}
                  className="h-6 rounded-xs bg-purple-500 hover:scale-110 transition-all cursor-pointer"
                  style={{ opacity }}
                  title={`${day} ${hour}:00 - ${point?.bookings || 0} bookings`}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function ConversionFunnel({ data }) {
  const funnelData = [
    { name: 'Total Inquiries', value: data.reduce((sum, s) => sum + s.inquiries, 0), fill: '#9333EA' },
    { name: 'Qualified Leads', value: Math.round(data.reduce((sum, s) => sum + s.inquiries, 0) * 0.7), fill: '#4F46E5' },
    { name: 'Proposals Sent', value: Math.round(data.reduce((sum, s) => sum + s.inquiries, 0) * 0.5), fill: '#06B6D4' },
    { name: 'Confirmed Bookings', value: data.reduce((sum, s) => sum + s.confirmed, 0), fill: '#10B981' }
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <div className="space-y-3">
        {funnelData.map((item, index) => {
          const percentage = index === 0 ? 100 : (item.value / funnelData[0].value * 100);
          return (
            <div key={item.name} className="flex items-center">
              <div className="w-32 text-sm text-gray-700">{item.name}</div>
              <div className="flex-1 bg-gray-200 rounded-full h-8 relative">
                <div
                  className="h-8 rounded-full flex items-center justify-center text-white text-sm font-medium transition-all"
                  style={{ 
                    width: `${percentage}%`,
                    backgroundColor: item.fill
                  }}
                >
                  {item.value}
                </div>
              </div>
              <div className="w-16 text-sm text-gray-500 text-right">
                {percentage.toFixed(1)}%
              </div>
            </div>
          );
        })}
      </div>
    </ResponsiveContainer>
  );
}

function GoalProgress({ goals }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {Object.entries(goals).map(([key, goal]) => {
        const percentage = (goal.current / goal.target * 100);
        const isAchieved = percentage >= 100;
        const isWarning = percentage < 50;
        
        return (
          <div key={key} className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-gray-900 capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </h4>
              <div className={`flex items-center text-sm ${
                isAchieved ? 'text-green-600' : isWarning ? 'text-red-600' : 'text-yellow-600'
              }`}>
                {isAchieved ? <CheckCircle size={16} /> : isWarning ? <AlertTriangle size={16} /> : <Clock size={16} />}
              </div>
            </div>
            
            <div className="mb-2">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>{goal.current.toLocaleString()}</span>
                <span>{goal.target.toLocaleString()}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${
                    isAchieved ? 'bg-green-500' : isWarning ? 'bg-red-500' : 'bg-yellow-500'
                  }`}
                  style={{ width: `${Math.min(100, percentage)}%` }}
                />
              </div>
            </div>
            
            <div className="text-xs text-gray-500">
              {percentage.toFixed(1)}% of target achieved
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function EnhancedAnalyticsPage() {
  const [dateRange, setDateRange] = useState('7d');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showCustomRange, setShowCustomRange] = useState(false);
  const [alerts, setAlerts] = useState([]);

  // Build query string for API call
  const buildQueryString = () => {
    const params = new URLSearchParams();
    if (showCustomRange && customStartDate && customEndDate) {
      params.append('startDate', customStartDate);
      params.append('endDate', customEndDate);
    } else {
      params.append('range', dateRange);
    }
    return params.toString();
  };

  const { data: analytics, isLoading, error, refetch } = useQuery({
    queryKey: ['analytics', 'enhanced', dateRange, customStartDate, customEndDate],
    queryFn: async () => {
      const queryString = buildQueryString();
      const response = await fetch(`/api/analytics/enhanced?${queryString}`);
      if (!response.ok) {
        throw new Error('Failed to fetch analytics');
      }
      return response.json();
    },
  });

  // Check for alerts when data updates
  useEffect(() => {
    if (analytics?.goals) {
      const newAlerts = [];
      Object.entries(analytics.goals).forEach(([key, goal]) => {
        const percentage = (goal.current / goal.target * 100);
        if (percentage < 50) {
          newAlerts.push({
            id: key,
            type: 'warning',
            title: `${key.replace(/([A-Z])/g, ' $1').trim()} Below Target`,
            message: `Currently at ${percentage.toFixed(1)}% of target`
          });
        }
      });
      setAlerts(newAlerts);
    }
  }, [analytics]);

  // Export function
  const handleExport = async (format) => {
    if (format === 'pdf') {
      // Create a simple PDF export
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <html>
          <head>
            <title>Analytics Report</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .metric { margin: 10px 0; padding: 10px; border: 1px solid #ccc; }
              .metric h3 { margin: 0; color: #333; }
              .metric p { margin: 5px 0; color: #666; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Analytics Report</h1>
              <p>Generated on ${new Date().toLocaleDateString()}</p>
            </div>
            <div class="metric">
              <h3>Total Bookings</h3>
              <p>${analytics?.overview?.bookings?.total || 0}</p>
            </div>
            <div class="metric">
              <h3>Confirmed Bookings</h3>
              <p>${analytics?.overview?.bookings?.confirmed || 0}</p>
            </div>
            <div class="metric">
              <h3>Revenue</h3>
              <p>$${analytics?.overview?.revenue?.current?.toLocaleString() || 0}</p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    } else if (format === 'csv') {
      // Create CSV export
      const csvData = [
        ['Metric', 'Value'],
        ['Total Bookings', analytics?.overview?.bookings?.total || 0],
        ['Confirmed Bookings', analytics?.overview?.bookings?.confirmed || 0],
        ['Revenue', analytics?.overview?.revenue?.current || 0],
        ['Active Projects', analytics?.overview?.projects?.active || 0]
      ];
      
      const csv = csvData.map(row => row.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'analytics-report.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-800 mb-2">Error Loading Analytics</h2>
            <p className="text-red-600">Failed to load analytics data. Please try again later.</p>
            <button 
              onClick={() => refetch()}
              className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
            >
              Retry
            </button>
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
              <h1 className="text-3xl font-bold text-gray-900">Enhanced Analytics</h1>
              <p className="text-gray-600 mt-1">Advanced insights with goals, alerts, and export capabilities</p>
            </div>
            <div className="flex items-center space-x-4">
              {/* Alerts Bell */}
              <div className="relative">
                <button className="p-2 text-gray-600 hover:text-gray-900 relative">
                  <Bell size={20} />
                  {alerts.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {alerts.length}
                    </span>
                  )}
                </button>
              </div>

              {/* Export Dropdown */}
              <div className="relative group">
                <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                  <Download size={16} />
                  <span>Export</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                  <button
                    onClick={() => handleExport('pdf')}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center space-x-2"
                  >
                    <FileText size={16} />
                    <span>Export as PDF</span>
                  </button>
                  <button
                    onClick={() => handleExport('csv')}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center space-x-2"
                  >
                    <BarChart3 size={16} />
                    <span>Export as CSV</span>
                  </button>
                </div>
              </div>

              {/* Date Range Controls */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowCustomRange(!showCustomRange)}
                  className="p-2 text-gray-600 hover:text-gray-900"
                >
                  <Filter size={20} />
                </button>
                <select
                  value={dateRange}
                  onChange={(e) => {
                    setDateRange(e.target.value);
                    setShowCustomRange(false);
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                >
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                </select>
              </div>
            </div>
          </div>

          {/* Custom Date Range */}
          {showCustomRange && (
            <div className="mt-4 flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-500"
              />
              <span className="text-gray-600">to</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-500"
              />
              <button
                onClick={() => refetch()}
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
              >
                Apply
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Alerts Bar */}
      {alerts.length > 0 && (
        <div className="bg-red-50 border-b border-red-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center space-x-4">
              <AlertTriangle size={20} className="text-red-600" />
              <div className="flex-1">
                <span className="text-red-800 font-medium">
                  {alerts.length} Goal{alerts.length > 1 ? 's' : ''} Need Attention
                </span>
                <div className="text-red-600 text-sm mt-1">
                  {alerts.map(alert => alert.title).join(', ')}
                </div>
              </div>
              <button
                onClick={() => setAlerts([])}
                className="text-red-600 hover:text-red-800"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white rounded-xl shadow-xs border border-gray-200 p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded-sm w-1/3 mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded-sm w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded-sm w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Key Metrics with Goals */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Total Bookings"
                value={analytics?.overview?.bookings?.total || 0}
                change={analytics?.overview?.bookings?.growth}
                trend={analytics?.overview?.bookings?.growth >= 0 ? 'up' : 'down'}
                icon={Calendar}
                target={analytics?.goals?.monthlyBookings?.target}
                alert={analytics?.goals?.monthlyBookings?.current < analytics?.goals?.monthlyBookings?.target * 0.5}
              />
              <StatCard
                title="Conversion Rate"
                value={analytics?.overview?.bookings?.confirmationRate || 0}
                suffix="%"
                icon={Target}
                target={analytics?.goals?.conversionRate?.target}
                alert={analytics?.overview?.bookings?.confirmationRate < analytics?.goals?.conversionRate?.target * 0.5}
              />
              <StatCard
                title="Revenue"
                value={analytics?.overview?.revenue?.current || 0}
                change={analytics?.overview?.revenue?.growth}
                trend={analytics?.overview?.revenue?.growth >= 0 ? 'up' : 'down'}
                prefix="$"
                icon={DollarSign}
                target={analytics?.goals?.monthlyRevenue?.target}
                alert={analytics?.overview?.revenue?.current < analytics?.goals?.monthlyRevenue?.target * 0.5}
              />
              <StatCard
                title="Project Completion"
                value={analytics?.overview?.projects?.completionRate || 0}
                suffix="%"
                icon={CheckCircle}
                target={analytics?.goals?.projectCompletion?.target}
                alert={analytics?.overview?.projects?.completionRate < analytics?.goals?.projectCompletion?.target * 0.5}
              />
            </div>

            {/* Goals Progress */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Goal Progress</h3>
                <button className="text-purple-600 hover:text-purple-700 flex items-center space-x-1">
                  <Settings size={16} />
                  <span className="text-sm">Configure Goals</span>
                </button>
              </div>
              {analytics?.goals && <GoalProgress goals={analytics.goals} />}
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Revenue Trends */}
              <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Revenue & Booking Trends</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics?.trends?.daily || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis yAxisId="bookings" orientation="left" tick={{ fontSize: 12 }} />
                    <YAxis yAxisId="revenue" orientation="right" tick={{ fontSize: 12 }} />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleDateString()}
                      formatter={(value, name) => [
                        name === 'revenue' ? `$${value.toLocaleString()}` : value,
                        name === 'revenue' ? 'Revenue' : 'Bookings'
                      ]}
                    />
                    <Bar yAxisId="bookings" dataKey="bookings" fill="#9333EA" opacity={0.3} />
                    <Line yAxisId="revenue" type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Service Funnel */}
              <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Conversion Funnel</h3>
                <ConversionFunnel data={analytics?.services || []} />
              </div>
            </div>

            {/* Heatmap */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Booking Activity Heatmap</h3>
              <HeatmapChart data={analytics?.heatmap || []} />
            </div>

            {/* Service Performance Table */}
            <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Service Performance</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Service</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-700">Inquiries</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-700">Confirmed</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-700">Conversion</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-700">Avg Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(analytics?.services || []).map((service, index) => (
                      <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium text-gray-900">{service.name}</td>
                        <td className="py-3 px-4 text-right text-gray-700">{service.inquiries}</td>
                        <td className="py-3 px-4 text-right text-gray-700">{service.confirmed}</td>
                        <td className="py-3 px-4 text-right">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            service.conversionRate >= 70 ? 'bg-green-100 text-green-800' :
                            service.conversionRate >= 50 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {service.conversionRate.toFixed(1)}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-gray-700">
                          ${service.avgValue.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}