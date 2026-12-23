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
    price: "From £495",
    description: "Intelligent customer service and lead generation",
    features: [
      "Custom AI training on your business data",
      "24/7 customer support automation",
      "Lead qualification and capture",
      "Multi-platform integration (website, WhatsApp, Facebook)",
      "Natural language processing",
      "Performance analytics and optimization",
    ],
    benefits: [
      { icon: Clock, text: "24/7 customer support without human intervention" },
      { icon: Users, text: "Handle 1000+ conversations simultaneously" },
    ],
  },
  automation: {
    name: "AI Business Automation",
    icon: Workflow,
    price: "From £1,497",
    description: "Intelligent workflow automation and process optimization",
    features: [
      "Business process analysis and mapping",
      "AI-powered decision making systems",
      "Document processing and data extraction",
      "Predictive analytics and forecasting",
      "Custom AI model development",
      "Seamless integration with existing systems",
    ],
    benefits: [
      { icon: Zap, text: "Reduce manual work by up to 85%" },
      { icon: Target, text: "99.9% accuracy in automated decisions" },
    ],
  },
  content: {
    name: "AI Content Generation",
    icon: Lightbulb,
    price: "From £895",
    description: "Automated content creation and brand voice training",
    features: [
      "Custom AI content models for your brand",
      "SEO-optimized blog posts and articles",
      "Social media content automation",
      "Email marketing campaigns",
      "Product descriptions and marketing copy",
      "Brand voice consistency training",
    ],
    benefits: [
      { icon: Lightbulb, text: "Generate 50+ pieces of content per hour" },
      { icon: BarChart3, text: "SEO-optimized content with higher engagement" },
    ],
  },
  analytics: {
    name: "AI Analytics & Insights",
    icon: PieChart,
    price: "From £1,295",
    description: "Machine learning powered business intelligence",
    features: [
      "Custom ML models for your industry",
      "Predictive sales and revenue forecasting",
      "Customer behavior analysis and segmentation",
      "Automated reporting and alerts",
      "Real-time business intelligence dashboards",
      "Data visualization and trend analysis",
    ],
    benefits: [
      { icon: PieChart, text: "Predict trends 3-6 months in advance" },
      { icon: TrendingUp, text: "Increase revenue by 25-40% through insights" },
    ],
  },
};

/* Removed on 22 December 2026: this array held invented clients, quotes and
   revenue figures. The page renders components/case-studies/ProofSection instead,
   which says plainly that nothing is published yet. Real entries come from
   CASE_STUDIES in data/business.ts. */

export const packages = [
  {
    name: "AI Starter",
    price: "£495-£895",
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
    price: "£1,295-£2,495",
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
    price: "From £4,995",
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

/* Removed on 22 December 2026: this array held invented clients, quotes and
   revenue figures. The page renders components/case-studies/ProofSection instead,
   which says plainly that nothing is published yet. Real entries come from
   CASE_STUDIES in data/business.ts. */
