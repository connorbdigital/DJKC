// @ts-nocheck
"use client";

import { useState } from "react";
import { 
  Users, 
  Eye, 
  ShoppingCart, 
  CreditCard, 
  CheckCircle, 
  Repeat,
  ArrowRight,
  Star,
  Clock,
  DollarSign,
  Target,
  TrendingUp,
  Gift,
  MessageCircle,
  Bell,
  Settings,
  BarChart3
} from "lucide-react";

export default function CustomerJourneyPage() {
  const [activeStep, setActiveStep] = useState(0);

  const journeySteps = [
    {
      id: 0,
      title: "Visitor Arrives",
      subtitle: "First Impression",
      description: "User discovers your website through search, social media, or referrals",
      icon: Eye,
      color: "from-blue-500 to-cyan-500",
      stage: "Awareness",
      touchpoints: [
        "Landing on homepage",
        "Viewing service pages", 
        "Reading case studies",
        "Checking pricing"
      ],
      goals: [
        "Understand your services",
        "Build initial trust",
        "See value proposition"
      ],
      metrics: ["Page views", "Time on site", "Bounce rate"],
      tools: ["Website analytics", "Heat maps", "User recordings"]
    },
    {
      id: 1,
      title: "Service Discovery",
      subtitle: "Exploring Options",
      description: "Visitor browses services, compares packages, and evaluates fit for their needs",
      icon: Target,
      color: "from-purple-500 to-pink-500",
      stage: "Interest",
      touchpoints: [
        "Service comparison",
        "Package selection",
        "Feature exploration",
        "Price evaluation"
      ],
      goals: [
        "Find the right service",
        "Understand pricing",
        "Compare options"
      ],
      metrics: ["Service page views", "Package comparisons", "Time spent"],
      tools: ["Service finder", "Comparison tables", "Interactive demos"]
    },
    {
      id: 2,
      title: "Cart Addition",
      subtitle: "Intent to Purchase",
      description: "User adds services to cart, sees discounts, and begins purchase consideration",
      icon: ShoppingCart,
      color: "from-green-500 to-emerald-500",
      stage: "Consideration",
      touchpoints: [
        "Add to cart",
        "View cart summary",
        "See discount offers",
        "Calculate total"
      ],
      goals: [
        "Review selections",
        "Understand pricing",
        "See value in bundle"
      ],
      metrics: ["Cart additions", "Cart abandonment", "Average cart value"],
      tools: ["Shopping cart", "Discount engine", "Price calculator"]
    },
    {
      id: 3,
      title: "Checkout Process",
      subtitle: "Payment Decision",
      description: "Customer enters details, chooses payment method, and completes purchase",
      icon: CreditCard,
      color: "from-orange-500 to-red-500",
      stage: "Purchase",
      touchpoints: [
        "Guest vs account signup",
        "Payment method selection",
        "Order review",
        "Payment completion"
      ],
      goals: [
        "Complete transaction",
        "Secure payment",
        "Confirm order"
      ],
      metrics: ["Conversion rate", "Payment success", "Checkout time"],
      tools: ["Stripe checkout", "Guest checkout", "Order confirmation"]
    },
    {
      id: 4,
      title: "Customer Onboarding",
      subtitle: "First Experience",
      description: "New customer receives welcome communications and project kickoff",
      icon: CheckCircle,
      color: "from-teal-500 to-blue-500",
      stage: "Delivery",
      touchpoints: [
        "Welcome email",
        "Account setup",
        "Project briefing",
        "Timeline planning"
      ],
      goals: [
        "Set expectations",
        "Begin project",
        "Build relationship"
      ],
      metrics: ["Onboarding completion", "Response time", "Satisfaction"],
      tools: ["Email automation", "Project management", "Customer portal"]
    },
    {
      id: 5,
      title: "Ongoing Relationship",
      subtitle: "Customer Success",
      description: "Long-term relationship with upsells, renewals, and referrals",
      icon: Repeat,
      color: "from-indigo-500 to-purple-500",
      stage: "Retention",
      touchpoints: [
        "Regular check-ins",
        "Additional services",
        "Subscription renewals",
        "Referral requests"
      ],
      goals: [
        "Deliver value",
        "Expand services",
        "Generate referrals"
      ],
      metrics: ["Customer lifetime value", "Retention rate", "Referrals"],
      tools: ["CRM system", "Subscription management", "Referral program"]
    }
  ];

  const conversionMetrics = [
    { label: "Website Visitors", value: "10,000", percentage: "100%", color: "text-blue-400" },
    { label: "Service Page Views", value: "3,500", percentage: "35%", color: "text-purple-400" },
    { label: "Cart Additions", value: "875", percentage: "8.75%", color: "text-green-400" },
    { label: "Checkout Started", value: "525", percentage: "5.25%", color: "text-orange-400" },
    { label: "Payments Completed", value: "315", percentage: "3.15%", color: "text-teal-400" },
    { label: "Repeat Customers", value: "189", percentage: "60%", color: "text-indigo-400" }
  ];

  const optimizationStrategies = [
    {
      stage: "Awareness",
      strategies: [
        "SEO optimization for service pages",
        "Social proof and testimonials",
        "Clear value propositions",
        "Fast loading times"
      ],
      impact: "Increase quality traffic by 40%"
    },
    {
      stage: "Interest", 
      strategies: [
        "Interactive service demos",
        "Comparison tools",
        "Case study showcases",
        "Free consultations"
      ],
      impact: "Improve engagement by 60%"
    },
    {
      stage: "Consideration",
      strategies: [
        "Smart discount offers",
        "Bundle recommendations", 
        "Limited-time promotions",
        "Social proof widgets"
      ],
      impact: "Increase cart conversion by 35%"
    },
    {
      stage: "Purchase",
      strategies: [
        "Guest checkout option",
        "Multiple payment methods",
        "Progress indicators",
        "Security badges"
      ],
      impact: "Reduce cart abandonment by 45%"
    },
    {
      stage: "Delivery",
      strategies: [
        "Automated onboarding",
        "Clear communication",
        "Progress tracking",
        "Expectation setting"
      ],
      impact: "Improve satisfaction by 50%"
    },
    {
      stage: "Retention",
      strategies: [
        "Regular value delivery",
        "Proactive communication",
        "Upsell opportunities",
        "Referral incentives"
      ],
      impact: "Grow customer lifetime value"
    }
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Visitor to Customer
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Journey Map
            </span>
          </h1>
          <p className="text-lg text-white/80 max-w-3xl mx-auto">
            See how our integrated payment system transforms website visitors into loyal customers through every stage of their journey
          </p>
        </div>

        {/* Journey Steps */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">Customer Journey Stages</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {journeySteps.map((step, index) => {
              const IconComponent = step.icon;
              return (
                <div
                  key={step.id}
                  onClick={() => setActiveStep(index)}
                  className={`backdrop-blur-xl border rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:scale-105 ${
                    activeStep === index 
                      ? 'bg-white/20 border-white/40 shadow-2xl' 
                      : 'bg-white/10 border-white/20 hover:bg-white/15'
                  }`}
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className={`w-12 h-12 bg-linear-to-r ${step.color} rounded-xl flex items-center justify-center`}>
                      <IconComponent size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{step.title}</h3>
                      <p className="text-white/60 text-sm">{step.subtitle}</p>
                    </div>
                  </div>
                  
                  <p className="text-white/80 text-sm mb-4">{step.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 bg-linear-to-r ${step.color} text-white text-xs font-medium rounded-full`}>
                      {step.stage}
                    </span>
                    <ArrowRight size={16} className="text-white/40" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Step Details */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <div className="grid lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-bold text-white mb-6">
                  {journeySteps[activeStep].title} - Key Details
                </h3>
                
                <div className="space-y-6">
                  <div>
                    <h4 className="text-white font-semibold mb-3 flex items-center">
                      <Target size={16} className="mr-2 text-[#9333EA]" />
                      Customer Touchpoints
                    </h4>
                    <ul className="space-y-2">
                      {journeySteps[activeStep].touchpoints.map((point, i) => (
                        <li key={i} className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-[#9333EA] rounded-full"></div>
                          <span className="text-white/80 text-sm">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-white font-semibold mb-3 flex items-center">
                      <Star size={16} className="mr-2 text-green-400" />
                      Customer Goals
                    </h4>
                    <ul className="space-y-2">
                      {journeySteps[activeStep].goals.map((goal, i) => (
                        <li key={i} className="flex items-center space-x-2">
                          <CheckCircle size={14} className="text-green-400" />
                          <span className="text-white/80 text-sm">{goal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <div className="space-y-6">
                  <div>
                    <h4 className="text-white font-semibold mb-3 flex items-center">
                      <BarChart3 size={16} className="mr-2 text-blue-400" />
                      Key Metrics
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {journeySteps[activeStep].metrics.map((metric, i) => (
                        <div key={i} className="bg-white/5 rounded-lg p-3">
                          <span className="text-white/80 text-sm">{metric}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-white font-semibold mb-3 flex items-center">
                      <Settings size={16} className="mr-2 text-orange-400" />
                      Tools & Systems
                    </h4>
                    <div className="space-y-2">
                      {journeySteps[activeStep].tools.map((tool, i) => (
                        <div key={i} className="bg-white/5 rounded-lg p-3">
                          <span className="text-white/80 text-sm">{tool}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Conversion Funnel */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">Conversion Funnel Metrics</h2>
          
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <div className="space-y-6">
              {conversionMetrics.map((metric, index) => (
                <div key={index} className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold">{metric.label}</span>
                    <div className="flex items-center space-x-3">
                      <span className={`font-bold text-lg ${metric.color}`}>{metric.value}</span>
                      <span className="text-white/60 text-sm">{metric.percentage}</span>
                    </div>
                  </div>
                  
                  <div className="w-full bg-white/10 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full bg-linear-to-r ${
                        index === 0 ? 'from-blue-500 to-blue-400' :
                        index === 1 ? 'from-purple-500 to-purple-400' :
                        index === 2 ? 'from-green-500 to-green-400' :
                        index === 3 ? 'from-orange-500 to-orange-400' :
                        index === 4 ? 'from-teal-500 to-teal-400' :
                        'from-indigo-500 to-indigo-400'
                      }`}
                      style={{ 
                        width: `${parseFloat(metric.percentage)}%`,
                        maxWidth: '100%'
                      }}
                    ></div>
                  </div>
                  
                  {index < conversionMetrics.length - 1 && (
                    <div className="flex justify-center mt-4">
                      <ArrowRight size={20} className="text-white/40" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Optimization Strategies */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">Optimization Strategies</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {optimizationStrategies.map((strategy, index) => (
              <div key={index} className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">{strategy.stage} Stage</h3>
                
                <ul className="space-y-2 mb-4">
                  {strategy.strategies.map((item, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <div className="w-2 h-2 bg-[#9333EA] rounded-full mt-2 shrink-0"></div>
                      <span className="text-white/80 text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-lg p-3">
                  <span className="text-[#9333EA] font-semibold text-sm">Expected Impact:</span>
                  <p className="text-white/80 text-sm mt-1">{strategy.impact}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Key Success Metrics */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">Key Success Metrics</h2>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-linear-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <TrendingUp size={32} className="text-white" />
              </div>
              <h3 className="text-white font-semibold mb-2">Conversion Rate</h3>
              <p className="text-3xl font-bold text-blue-400 mb-1">3.15%</p>
              <p className="text-white/60 text-sm">Industry: 2.4%</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-linear-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <DollarSign size={32} className="text-white" />
              </div>
              <h3 className="text-white font-semibold mb-2">Average Order Value</h3>
              <p className="text-3xl font-bold text-green-400 mb-1">£1,847</p>
              <p className="text-white/60 text-sm">+23% YoY</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-linear-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Clock size={32} className="text-white" />
              </div>
              <h3 className="text-white font-semibold mb-2">Customer Lifetime Value</h3>
              <p className="text-3xl font-bold text-purple-400 mb-1">£4,230</p>
              <p className="text-white/60 text-sm">18 months avg</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-linear-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Repeat size={32} className="text-white" />
              </div>
              <h3 className="text-white font-semibold mb-2">Retention Rate</h3>
              <p className="text-3xl font-bold text-orange-400 mb-1">68%</p>
              <p className="text-white/60 text-sm">12 month cohort</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}