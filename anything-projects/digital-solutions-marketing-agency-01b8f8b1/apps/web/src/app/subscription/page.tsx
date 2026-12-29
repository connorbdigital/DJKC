// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import {
  CreditCard,
  Calendar,
  DollarSign,
  AlertCircle,
  CheckCircle,
  XCircle,
  Download,
  RefreshCw,
  ExternalLink,
  PauseCircle,
  PlayCircle,
  Trash2,
} from "lucide-react";
import useUser from "@/utils/useUser";

export default function SubscriptionPage() {
  const { data: user, loading: userLoading } = useUser();
  const [subscriptions, setSubscriptions] = useState([]);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const RETAINER_PLANS = [
    {
      id: "starter",
      name: "Starter Retainer",
      price: 497,
      hours: "10 hrs/mo",
      color: "#3B82F6",
      features: [
        "10 hours of dev/design time",
        "Email support (48h)",
        "Monthly strategy call",
        "Roll-over up to 5 hrs",
      ],
    },
    {
      id: "growth",
      name: "Growth Retainer",
      price: 1497,
      hours: "35 hrs/mo",
      color: "#9333EA",
      popular: true,
      features: [
        "35 hours of dev/design time",
        "Priority support (24h)",
        "Weekly strategy calls",
        "Unlimited roll-over",
        "Dedicated project manager",
      ],
    },
    {
      id: "scale",
      name: "Scale Retainer",
      price: 3997,
      hours: "100 hrs/mo",
      color: "#10B981",
      features: [
        "100 hours of dev/design time",
        "Same-day support",
        "Daily standups available",
        "Full team access",
        "Quarterly roadmap planning",
        "SLA guarantee",
      ],
    },
  ];

  useEffect(() => {
    if (user) {
      fetchSubscriptionData();
    }
  }, [user]);

  const fetchSubscriptionData = async () => {
    try {
      setLoading(true);

      // Fetch user's payment records and subscription info
      const response = await fetch("/api/subscription/details");
      if (!response.ok) {
        throw new Error("Failed to fetch subscription data");
      }

      const data = await response.json();
      setSubscriptions(data.subscriptions || []);
      setPaymentHistory(data.paymentHistory || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async (subscriptionId) => {
    if (
      !confirm(
        "Are you sure you want to cancel this subscription? This cannot be undone.",
      )
    ) {
      return;
    }

    try {
      const response = await fetch("/api/subscription/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId }),
      });

      if (!response.ok) {
        throw new Error("Failed to cancel subscription");
      }

      await fetchSubscriptionData();
      alert("Subscription cancelled successfully");
    } catch (error) {
      alert("Error cancelling subscription: " + error.message);
    }
  };

  const handleUpdatePaymentMethod = async () => {
    try {
      const response = await fetch("/api/subscription/update-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error("Failed to create update session");
      }

      const { url } = await response.json();
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      alert("Error updating payment method: " + error.message);
    }
  };

  const handleSwitchPlan = async (planId) => {
    try {
      const response = await fetch("/api/subscription/update-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      if (!response.ok) {
        throw new Error("Failed to switch plan");
      }
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("Plan change initiated — check your email for confirmation.");
        await fetchSubscriptionData();
      }
    } catch (error) {
      alert("Error switching plan: " + error.message);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "active":
        return <CheckCircle size={20} className="text-green-400" />;
      case "past_due":
        return <AlertCircle size={20} className="text-yellow-400" />;
      case "canceled":
        return <XCircle size={20} className="text-red-400" />;
      case "paused":
        return <PauseCircle size={20} className="text-blue-400" />;
      default:
        return <AlertCircle size={20} className="text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "text-green-400 bg-green-400/10 border-green-400/20";
      case "past_due":
        return "text-yellow-400 bg-yellow-400/10 border-yellow-400/20";
      case "canceled":
        return "text-red-400 bg-red-400/10 border-red-400/20";
      case "paused":
        return "text-blue-400 bg-blue-400/10 border-blue-400/20";
      default:
        return "text-gray-400 bg-gray-400/10 border-gray-400/20";
    }
  };

  if (userLoading || loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#9333EA]/30 border-t-[#9333EA] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/80">Loading subscription details...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-white mb-4">Access Denied</h1>
          <p className="text-white/70 mb-6">
            Please sign in to view your subscription details.
          </p>
          <a
            href="/account/signin"
            className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
          >
            <span>Sign In</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Subscription Management
          </h1>
          <p className="text-white/70">
            Manage your active subscriptions and payment history
          </p>
        </div>

        {/* Retainer Plans — switch/upgrade/downgrade */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 mb-8">
          <h2 className="text-xl font-bold text-white mb-2">Retainer Plans</h2>
          <p className="text-white/60 text-sm mb-6">
            Upgrade, downgrade or switch any time. Changes are pro-rated
            automatically.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {RETAINER_PLANS.map((plan) => (
              <div
                key={plan.id}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col"
                style={
                  plan.popular ? { borderColor: "rgba(147,51,234,0.4)" } : {}
                }
              >
                {plan.popular && (
                  <span className="text-[10px] font-bold tracking-wider text-[#c084fc] mb-2">
                    MOST POPULAR
                  </span>
                )}
                <h3 className="text-white font-bold text-lg mb-1">
                  {plan.name}
                </h3>
                <p className="text-sm mb-3" style={{ color: plan.color }}>
                  {plan.hours}
                </p>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-white">
                    £{plan.price.toLocaleString()}
                  </span>
                  <span className="text-white/50 text-sm">/mo</span>
                </div>
                <div className="flex-1 space-y-2 mb-5">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-start gap-2">
                      <span
                        className="text-xs mt-0.5"
                        style={{ color: plan.color }}
                      >
                        ✓
                      </span>
                      <span className="text-white/70 text-xs leading-relaxed">
                        {f}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => handleSwitchPlan(plan.id)}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm transition-all"
                  style={{
                    background: `linear-gradient(135deg, ${plan.color}, #4F46E5)`,
                    color: "#fff",
                  }}
                >
                  Switch to {plan.name.split(" ")[0]}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Account Overview */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Account Overview</h2>
            <button
              onClick={fetchSubscriptionData}
              className="flex items-center space-x-2 text-white/70 hover:text-white transition-colors"
            >
              <RefreshCw size={16} />
              <span>Refresh</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-3">
                <CreditCard size={24} className="text-white" />
              </div>
              <h3 className="text-white font-semibold mb-1">
                Active Subscriptions
              </h3>
              <p className="text-2xl font-bold text-[#9333EA]">
                {subscriptions.filter((s) => s.status === "active").length}
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-linear-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                <DollarSign size={24} className="text-white" />
              </div>
              <h3 className="text-white font-semibold mb-1">Monthly Spend</h3>
              <p className="text-2xl font-bold text-green-400">
                £
                {subscriptions
                  .filter((s) => s.status === "active")
                  .reduce((sum, s) => sum + (s.amount || 0), 0)
                  .toLocaleString()}
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-linear-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Calendar size={24} className="text-white" />
              </div>
              <h3 className="text-white font-semibold mb-1">Member Since</h3>
              <p className="text-lg font-bold text-blue-400">
                {user.created_at
                  ? new Date(user.created_at).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
          </div>
        </div>

        {/* Active Subscriptions */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">
              Active Subscriptions
            </h2>
            <button
              onClick={handleUpdatePaymentMethod}
              className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <CreditCard size={16} />
              <span>Update Payment Method</span>
            </button>
          </div>

          {subscriptions.length === 0 ? (
            <div className="text-center py-12">
              <CreditCard size={64} className="text-white/30 mx-auto mb-4" />
              <p className="text-white/60 text-lg mb-2">
                No active subscriptions
              </p>
              <p className="text-white/40 text-sm">
                Subscribe to our services to see them here
              </p>
              <a
                href="/#pricing"
                className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 mt-4"
              >
                <span>Browse Services</span>
                <ExternalLink size={16} />
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {subscriptions.map((subscription, index) => (
                <div
                  key={index}
                  className="bg-white/5 border border-white/10 rounded-xl p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-white font-semibold text-lg">
                          {subscription.service_name}
                        </h3>
                        <div
                          className={`flex items-center space-x-2 px-3 py-1 rounded-full border ${getStatusColor(subscription.status)}`}
                        >
                          {getStatusIcon(subscription.status)}
                          <span className="text-sm font-medium capitalize">
                            {subscription.status}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-white/60">Amount</span>
                          <p className="text-white font-semibold">
                            £{(subscription.amount / 100).toFixed(2)}/month
                          </p>
                        </div>
                        <div>
                          <span className="text-white/60">Next Billing</span>
                          <p className="text-white font-semibold">
                            {subscription.next_billing_date
                              ? new Date(
                                  subscription.next_billing_date,
                                ).toLocaleDateString()
                              : "N/A"}
                          </p>
                        </div>
                        <div>
                          <span className="text-white/60">Started</span>
                          <p className="text-white font-semibold">
                            {new Date(
                              subscription.created_at,
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {subscription.status === "active" && (
                      <button
                        onClick={() =>
                          handleCancelSubscription(
                            subscription.stripe_subscription_id,
                          )
                        }
                        className="flex items-center space-x-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 px-4 py-2 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment History */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Payment History</h2>

          {paymentHistory.length === 0 ? (
            <div className="text-center py-12">
              <Calendar size={64} className="text-white/30 mx-auto mb-4" />
              <p className="text-white/60 text-lg mb-2">No payment history</p>
              <p className="text-white/40 text-sm">
                Your payments will appear here once you make a purchase
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left text-white/80 font-medium py-3">
                      Date
                    </th>
                    <th className="text-left text-white/80 font-medium py-3">
                      Service
                    </th>
                    <th className="text-left text-white/80 font-medium py-3">
                      Amount
                    </th>
                    <th className="text-left text-white/80 font-medium py-3">
                      Status
                    </th>
                    <th className="text-left text-white/80 font-medium py-3">
                      Invoice
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paymentHistory.map((payment, index) => (
                    <tr key={index} className="border-b border-white/5">
                      <td className="py-4 text-white">
                        {new Date(payment.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-4 text-white/80">
                        {payment.service_name}
                      </td>
                      <td className="py-4 text-white font-semibold">
                        £{(payment.amount / 100).toFixed(2)}
                      </td>
                      <td className="py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            payment.status === "completed"
                              ? "bg-green-400/10 text-green-400 border border-green-400/20"
                              : "bg-yellow-400/10 text-yellow-400 border border-yellow-400/20"
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>
                      <td className="py-4">
                        <button className="flex items-center space-x-2 text-[#9333EA] hover:text-[#7C3AED] transition-colors">
                          <Download size={16} />
                          <span>Download</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
