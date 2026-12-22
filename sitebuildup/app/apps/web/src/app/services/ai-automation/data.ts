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

export const caseStudies = [
  {
    client: "MedHealth Clinic",
    industry: "Healthcare",
    service: "AI Chatbot + Automation",
    challenge:
      "Medical clinic overwhelmed with appointment bookings and patient inquiries, staff spending 4+ hours daily on administrative tasks",
    solution:
      "AI chatbot for appointment booking, symptom pre-screening, and patient communication with automated workflow for appointment management",
    timeline: "8 weeks",
    investment: "£2,800",
    results: [
      "89% reduction in manual appointment bookings",
      "24/7 patient support availability",
      "67% decrease in missed appointments",
      "£48K annual savings in administrative costs",
      "95% patient satisfaction with AI interactions",
    ],
    image:
      "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=800&h=600&fit=crop&q=80",
    testimonial:
      "The AI system handles most of our patient inquiries automatically. Our staff can now focus on patient care instead of admin work.",
    author: "Dr. Sarah Williams, Practice Manager",
    metrics: {
      efficiency: "89%",
      savings: "£48K/year",
      satisfaction: "95%",
      availability: "24/7",
    },
  },
  {
    client: "RetailMax Distribution",
    industry: "Retail & Distribution",
    service: "AI Analytics + Business Automation",
    challenge:
      "Large retailer struggling with inventory management, demand forecasting, and manual order processing across 15 locations",
    solution:
      "AI-powered demand forecasting, automated inventory optimization, and intelligent order processing with predictive analytics dashboard",
    timeline: "12 weeks",
    investment: "£8,500",
    results: [
      "43% improvement in demand forecast accuracy",
      "£180K reduction in excess inventory costs",
      "78% faster order processing times",
      "Automated 85% of routine purchasing decisions",
      "Real-time insights across all locations",
    ],
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=600&fit=crop&q=80",
    testimonial:
      "AI transformed our operations from reactive to predictive. We now anticipate demand rather than just respond to it.",
    author: "James Carter, Operations Director",
    metrics: {
      accuracy: "43%",
      savings: "£180K",
      speed: "78%",
      automation: "85%",
    },
  },
  {
    client: "ContentCorp Agency",
    industry: "Marketing & Media",
    service: "AI Content Generation + Analytics",
    challenge:
      "Digital marketing agency struggled to scale content production for 50+ clients while maintaining quality and brand consistency",
    solution:
      "AI content generation system with brand voice training, automated social media scheduling, and performance analytics",
    timeline: "6 weeks",
    investment: "£3,200",
    results: [
      "500% increase in content output volume",
      "92% client satisfaction with AI-generated content",
      "68% reduction in content creation time",
      "Expanded client capacity from 50 to 200+",
      "£250K additional annual revenue",
    ],
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=600&fit=crop&q=80",
    testimonial:
      "AI content generation allowed us to scale beyond what we thought possible while maintaining our creative standards.",
    author: "Emma Rodriguez, Creative Director",
    metrics: {
      output: "500%",
      satisfaction: "92%",
      speed: "68%",
      revenue: "£250K",
    },
  },
];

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

export const testimonials = [
  {
    text: "AI automation has revolutionized our operations. We're processing 5x more customers with the same team size.",
    author: "Michael Chen",
    company: "TechFlow Solutions",
    rating: 5,
  },
  {
    text: "The AI chatbot handles 80% of our customer inquiries perfectly. Our response time went from hours to seconds.",
    author: "Rachel Green",
    company: "GreenLeaf Consulting",
    rating: 5,
  },
  {
    text: "Predictive analytics helped us reduce inventory costs by 40% while improving customer satisfaction.",
    author: "David Martinez",
    company: "Martinez Retail Group",
    rating: 5,
  },
];
