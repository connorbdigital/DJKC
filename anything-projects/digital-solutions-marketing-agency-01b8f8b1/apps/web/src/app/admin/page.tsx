// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import {
  Users,
  Calendar,
  FolderOpen,
  MessageSquare,
  TrendingUp,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  BarChart3,
  PieChart,
  Activity,
  Mail,
  FileText,
} from "lucide-react";
import useUser from "@/utils/useUser";

export default function AdminDashboard() {
  const { data: user, loading } = useUser();
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    } else if (!loading) {
      // No user (or signed out) — stop the loading spinner so the
      // "Access Denied" screen can render instead of spinning forever
      setLoadingStats(false);
    }
  }, [user, loading]);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, activityRes, bookingsRes, leadsRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/activity"),
        fetch("/api/admin/upcoming-bookings"),
        fetch("/api/waitlist/entries?limit=1000"),
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      if (activityRes.ok) {
        const activityData = await activityRes.json();
        setRecentActivity(activityData);
      }

      if (bookingsRes.ok) {
        const bookingsData = await bookingsRes.json();
        setUpcomingBookings(bookingsData);
      }

      if (leadsRes.ok) {
        const leadsData = await leadsRes.json();
        const entries = leadsData.entries || leadsData.data || [];
        setStats((prev) => ({
          ...prev,
          totalLeads: entries.length,
          pendingLeads: entries.filter((e) => e.status === "pending").length,
          newsletterSubs: entries.filter(
            (e) => e.waitlist_type === "newsletter",
          ).length,
        }));
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoadingStats(false);
    }
  };

  if (loading || loadingStats) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl text-white mb-4">Access Denied</h1>
          <p className="text-white/60 mb-6">
            Please sign in to access the admin dashboard
          </p>
          <a
            href="/account/signin"
            className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Projects",
      value: stats?.totalProjects || 0,
      icon: FolderOpen,
      color: "from-blue-500 to-blue-600",
      change: "+12%",
      trend: "up",
    },
    {
      title: "Active Teams",
      value: stats?.totalTeams || 0,
      icon: Users,
      color: "from-green-500 to-green-600",
      change: "+8%",
      trend: "up",
    },
    {
      title: "Revenue (MTD)",
      value: `£${(stats?.revenue || 0).toLocaleString()}`,
      icon: DollarSign,
      color: "from-emerald-500 to-teal-600",
      change: "+18%",
      trend: "up",
    },
    {
      title: "Pending Bookings",
      value: stats?.pendingBookings || 0,
      icon: Calendar,
      color: "from-orange-500 to-orange-600",
      change: "+23%",
      trend: "up",
    },
    {
      title: "Email Captures",
      value: stats?.totalLeads || 0,
      icon: Mail,
      color: "from-purple-500 to-pink-600",
      change: `${stats?.pendingLeads || 0} pending`,
      trend: "up",
    },
    {
      title: "Messages Today",
      value: stats?.messagesToday || 0,
      icon: MessageSquare,
      color: "from-purple-500 to-purple-600",
      change: "+15%",
      trend: "up",
    },
  ];

  const quickActions = [
    {
      name: "Email Captures & Leads",
      href: "/admin/leads",
      icon: Mail,
      color: "bg-purple-500",
    },
    {
      name: "Blog CMS",
      href: "/admin/blog",
      icon: FileText,
      color: "bg-fuchsia-500",
    },
    {
      name: "Review Moderation",
      href: "/admin/reviews",
      icon: CheckCircle,
      color: "bg-amber-500",
    },
    {
      name: "Invoices",
      href: "/admin/invoices",
      icon: FileText,
      color: "bg-pink-500",
    },
    {
      name: "Projects",
      href: "/admin/projects",
      icon: FolderOpen,
      color: "bg-blue-500",
    },
    { name: "Teams", href: "/admin/teams", icon: Users, color: "bg-green-500" },
    {
      name: "Bookings",
      href: "/admin/bookings",
      icon: Calendar,
      color: "bg-orange-500",
    },
    {
      name: "Chat Dashboard",
      href: "/admin/chat-dashboard",
      icon: MessageSquare,
      color: "bg-indigo-500",
    },
    {
      name: "Analytics",
      href: "/admin/analytics",
      icon: BarChart3,
      color: "bg-gray-500",
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
              <p className="text-white/60 mt-1">
                Welcome back, {user.name || user.email}
              </p>
            </div>
            <div className="text-white/60 text-sm">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div
              key={index}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/60 text-sm font-medium">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-white mt-2">
                    {stat.value}
                  </p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-green-400 mr-1" />
                    <span className="text-green-400 text-sm font-medium">
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div
                  className={`w-12 h-12 bg-linear-to-r ${stat.color} rounded-lg flex items-center justify-center`}
                >
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Quick Actions
              </h3>
              <div className="space-y-3">
                {quickActions.map((action, index) => (
                  <a
                    key={index}
                    href={action.href}
                    className="flex items-center p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all duration-200 group"
                  >
                    <div
                      className={`w-8 h-8 ${action.color} rounded-lg flex items-center justify-center mr-3`}
                    >
                      <action.icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-white/80 group-hover:text-white font-medium">
                      {action.name}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-1">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Recent Activity
              </h3>
              <div className="space-y-4">
                {recentActivity.length > 0 ? (
                  recentActivity.slice(0, 5).map((activity, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 shrink-0"></div>
                      <div>
                        <p className="text-white/80 text-sm">
                          {activity.description}
                        </p>
                        <p className="text-white/40 text-xs mt-1">
                          {new Date(activity.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-white/40 text-sm">No recent activity</p>
                )}
              </div>
            </div>
          </div>

          {/* Upcoming Bookings */}
          <div className="lg:col-span-1">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Upcoming Bookings
              </h3>
              <div className="space-y-4">
                {upcomingBookings.length > 0 ? (
                  upcomingBookings.slice(0, 5).map((booking, index) => (
                    <div
                      key={index}
                      className="border-l-2 border-purple-400 pl-3"
                    >
                      <p className="text-white/80 text-sm font-medium">
                        {booking.name}
                      </p>
                      <p className="text-white/60 text-xs">{booking.service}</p>
                      <p className="text-purple-400 text-xs mt-1">
                        {booking.preferred_date &&
                          new Date(booking.preferred_date).toLocaleDateString()}
                        {booking.preferred_time &&
                          ` at ${booking.preferred_time}`}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-white/40 text-sm">No upcoming bookings</p>
                )}
              </div>
              <a
                href="/admin/bookings"
                className="block text-center mt-4 text-purple-400 hover:text-purple-300 text-sm font-medium"
              >
                View All Bookings →
              </a>
            </div>
          </div>
        </div>

        {/* System Status */}
        <div className="mt-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <Activity className="w-5 h-5 mr-2" />
            System Status
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center justify-between p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <span className="text-white/80 text-sm">Database</span>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                <span className="text-green-400 text-sm">Online</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <span className="text-white/80 text-sm">API</span>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                <span className="text-green-400 text-sm">Online</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <span className="text-white/80 text-sm">Messaging</span>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                <span className="text-green-400 text-sm">Online</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <span className="text-white/80 text-sm">Storage</span>
              <div className="flex items-center">
                <div className="w-2 h-2 bg-yellow-400 rounded-full mr-2"></div>
                <span className="text-yellow-400 text-sm">85% Used</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
