// @ts-nocheck
"use client";
import { useState } from "react";
import { 
  Eye, 
  Target, 
  ShoppingCart, 
  CreditCard, 
  CheckCircle, 
  Repeat,
  ArrowRight,
  TrendingUp,
  Users,
  DollarSign
} from "lucide-react";

export default function VisitorToCustomerFlow({ compact = false }) {
  const [hoveredStep, setHoveredStep] = useState(null);

  const steps = [
    {
      id: 1,
      title: "Discover",
      subtitle: "Visitor Arrives",
      description: "User finds your website through search, social media, or referrals",
      icon: Eye,
      color: "from-blue-500 to-cyan-500",
      metrics: { conversion: "35%", count: "3,500 from 10,000 visitors" },
      actions: ["View homepage", "Browse services", "Read testimonials"]
    },
    {
      id: 2,
      title: "Explore",
      subtitle: "Service Discovery", 
      description: "Browse services, compare packages, and evaluate options",
      icon: Target,
      color: "from-purple-500 to-pink-500",
      metrics: { conversion: "25%", count: "875 add to cart" },
      actions: ["Compare packages", "Check pricing", "View demos"]
    },
    {
      id: 3,
      title: "Consider", 
      subtitle: "Add to Cart",
      description: "Add services to cart and see automatic discounts applied",
      icon: ShoppingCart,
      color: "from-green-500 to-emerald-500",
      metrics: { conversion: "60%", count: "525 start checkout" },
      actions: ["Add services", "See discounts", "Review total"]
    },
    {
      id: 4,
      title: "Purchase",
      subtitle: "Secure Checkout",
      description: "Complete payment with guest checkout or account creation",
      icon: CreditCard,
      color: "from-orange-500 to-red-500",
      metrics: { conversion: "60%", count: "315 complete payment" },
      actions: ["Enter details", "Choose payment", "Complete order"]
    },
    {
      id: 5,
      title: "Onboard",
      subtitle: "Welcome Experience", 
      description: "Receive welcome email and project kickoff materials",
      icon: CheckCircle,
      color: "from-teal-500 to-blue-500",
      metrics: { conversion: "95%", count: "299 successful onboards" },
      actions: ["Welcome email", "Account setup", "Project brief"]
    },
    {
      id: 6,
      title: "Retain",
      subtitle: "Ongoing Success",
      description: "Long-term relationship with additional services and referrals",
      icon: Repeat,
      color: "from-indigo-500 to-purple-500", 
      metrics: { conversion: "68%", count: "203 repeat customers" },
      actions: ["Additional services", "Renewals", "Referrals"]
    }
  ];

  const overallMetrics = [
    { label: "Overall Conversion", value: "3.15%", icon: TrendingUp, color: "text-blue-400" },
    { label: "Avg Order Value", value: "£1,847", icon: DollarSign, color: "text-green-400" },
    { label: "Customer LTV", value: "£4,230", icon: Users, color: "text-purple-400" }
  ];

  if (compact) {
    return (
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-6 text-center">
          Visitor to Customer Journey
        </h3>
        
        <div className="flex flex-wrap justify-center gap-4 mb-6">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <div key={step.id} className="flex items-center">
                <div 
                  className={`w-10 h-10 bg-linear-to-r ${step.color} rounded-xl flex items-center justify-center cursor-pointer hover:scale-110 transition-all duration-200`}
                  onMouseEnter={() => setHoveredStep(step.id)}
                  onMouseLeave={() => setHoveredStep(null)}
                >
                  <IconComponent size={20} className="text-white" />
                </div>
                {index < steps.length - 1 && (
                  <ArrowRight size={16} className="text-white/40 mx-2" />
                )}
              </div>
            );
          })}
        </div>

        {hoveredStep && (
          <div className="bg-white/5 rounded-lg p-4 text-center">
            <h4 className="text-white font-semibold mb-2">
              {steps.find(s => s.id === hoveredStep).title}
            </h4>
            <p className="text-white/70 text-sm mb-2">
              {steps.find(s => s.id === hoveredStep).description}
            </p>
            <p className="text-[#9333EA] font-bold">
              {steps.find(s => s.id === hoveredStep).metrics.count}
            </p>
          </div>
        )}

        <div className="grid grid-cols-3 gap-4 mt-6">
          {overallMetrics.map((metric, index) => {
            const IconComponent = metric.icon;
            return (
              <div key={index} className="text-center">
                <IconComponent size={20} className={`${metric.color} mx-auto mb-2`} />
                <p className={`font-bold ${metric.color}`}>{metric.value}</p>
                <p className="text-white/60 text-xs">{metric.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">
          From Visitor to Loyal Customer
        </h2>
        <p className="text-white/70">
          Our integrated system converts 3.15% of visitors into paying customers
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {steps.map((step, index) => {
          const IconComponent = step.icon;
          return (
            <div
              key={step.id}
              className="group bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-300 cursor-pointer"
              onMouseEnter={() => setHoveredStep(step.id)}
              onMouseLeave={() => setHoveredStep(null)}
            >
              <div className="flex items-center space-x-4 mb-4">
                <div className={`w-12 h-12 bg-linear-to-r ${step.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200`}>
                  <IconComponent size={24} className="text-white" />
                </div>
                <div>
                  <h3 className="text-white font-bold">{step.title}</h3>
                  <p className="text-white/60 text-sm">{step.subtitle}</p>
                </div>
              </div>

              <p className="text-white/80 text-sm mb-4">{step.description}</p>

              <div className="space-y-2 mb-4">
                {step.actions.map((action, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 bg-[#9333EA] rounded-full"></div>
                    <span className="text-white/70 text-xs">{action}</span>
                  </div>
                ))}
              </div>

              <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-lg p-3">
                <p className="text-[#9333EA] font-semibold text-sm">{step.metrics.conversion} convert</p>
                <p className="text-white/70 text-xs">{step.metrics.count}</p>
              </div>

              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                  <ArrowRight size={20} className="text-white/40" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Key Metrics */}
      <div className="border-t border-white/10 pt-6">
        <h3 className="text-lg font-bold text-white mb-4 text-center">Key Performance Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {overallMetrics.map((metric, index) => {
            const IconComponent = metric.icon;
            return (
              <div key={index} className="text-center bg-white/5 rounded-lg p-4">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <IconComponent size={24} className={metric.color} />
                </div>
                <h4 className="text-white font-semibold mb-1">{metric.label}</h4>
                <p className={`text-2xl font-bold ${metric.color}`}>{metric.value}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Call to Action */}
      <div className="mt-8 text-center">
        <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-xl p-6">
          <h4 className="text-white font-bold mb-2">Ready to Optimize Your Conversion?</h4>
          <p className="text-white/70 text-sm mb-4">
            Our payment system and customer journey optimization can help you achieve similar results
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200">
              Get Started Today
            </button>
            <a 
              href="/customer-journey"
              className="bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200"
            >
              View Full Journey
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}