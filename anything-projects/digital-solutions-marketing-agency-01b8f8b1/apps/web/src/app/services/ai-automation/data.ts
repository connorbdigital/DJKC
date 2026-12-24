// @ts-nocheck
import {
  Brain,
  TrendingUp,
  Zap,
  Target,
  BarChart3,
  Clock,
  Users,
  Shield,
  Bot,
  Lightbulb,
  Workflow,
  PieChart,
} from "lucide-react";

export const aiServices = {
  chatbot: {
    name: "AI Chatbot Integration",
    icon: Bot,
    price: "See catalogue pricing below",
    description: "Intelligent customer service and lead generation",
    features: [
      "Custom AI training on your business data",
      "24/7 customer support automation",
      "Lead qualification and capture",
      "Multi-platform integration (website, WhatsApp, Facebook)",
      "Natural language processing",
      "Performance analytics and optimization",
    ],
    benefits: [],
  },
  automation: {
    name: "AI Business Automation",
    icon: Workflow,
    price: "See catalogue pricing below",
    description: "Intelligent workflow automation and process optimization",
    features: [
      "Business process analysis and mapping",
      "AI-powered decision making systems",
      "Document processing and data extraction",
      "Predictive analytics and forecasting",
      "Custom AI model development",
      "Seamless integration with existing systems",
    ],
    benefits: [],
  },
  content: {
    name: "AI Content Generation",
    icon: Lightbulb,
    price: "See catalogue pricing below",
    description: "Automated content creation and brand voice training",
    features: [
      "Custom AI content models for your brand",
      "SEO-optimized blog posts and articles",
      "Social media content automation",
      "Email marketing campaigns",
      "Product descriptions and marketing copy",
      "Brand voice consistency training",
    ],
    benefits: [],
  },
  analytics: {
    name: "AI Analytics & Insights",
    icon: PieChart,
    price: "See catalogue pricing below",
    description: "Machine learning powered business intelligence",
    features: [
      "Custom ML models for your industry",
      "Predictive sales and revenue forecasting",
      "Customer behavior analysis and segmentation",
      "Automated reporting and alerts",
      "Real-time business intelligence dashboards",
      "Data visualization and trend analysis",
    ],
    benefits: [],
  },
};

export const caseStudies = [];

export const packages = [
  {
    name: "AI Starter",
    price: "See catalogue pricing below",
    setup: "£299 setup",
    description: "Perfect for small businesses getting started with AI",
    features: [
      "AI chatbot for customer support",
      "Basic automation workflows",
      "Content generation for social media",
      "Simple analytics dashboard",
      "Email support",
      "1-month optimization",
    ],
    ideal: ["Small businesses", "Startups", "Local service providers"],
    popular: false,
  },
  {
    name: "AI Business",
    price: "See catalogue pricing below",
    setup: "£799 setup",
    description: "Comprehensive AI solutions for growing businesses",
    features: [
      "Advanced AI chatbot with lead qualification",
      "Multi-process automation",
      "Custom AI content generation",
      "Predictive analytics and forecasting",
      "CRM and system integrations",
      "Priority support",
      "3-month optimization and training",
    ],
    ideal: ["Growing businesses", "Professional services", "E-commerce"],
    popular: true,
  },
  {
    name: "AI Enterprise",
    price: "See catalogue pricing below",
    setup: "Custom setup",
    description: "Advanced AI implementation for large organizations",
    features: [
      "Custom AI model development",
      "Enterprise-wide automation",
      "Advanced machine learning analytics",
      "Multi-department integration",
      "Custom reporting and dashboards",
      "Dedicated AI consultant",
      "12-month support and optimization",
    ],
    ideal: [
      "Large enterprises",
      "Multi-location businesses",
      "Complex operations",
    ],
    popular: false,
  },
];

export const benefits = [
  {
    icon: Zap,
    title: "24/7 Automation",
    description: "AI works around the clock, handling tasks while you sleep",
  },
  {
    icon: Target,
    title: "Intelligent Decision Making",
    description: "Data-driven insights that improve business outcomes",
  },
  {
    icon: BarChart3,
    title: "Scalable Solutions",
    description:
      "AI grows with your business, handling increased volume effortlessly",
  },
  {
    icon: Shield,
    title: "Reliable Performance",
    description: "Consistent, error-free execution of complex tasks",
  },
];

export const testimonials = [];
