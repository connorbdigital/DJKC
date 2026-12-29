// @ts-nocheck
import {
  Workflow,
  Database,
  Settings,
  Users,
  Calendar,
  FileText,
  BarChart3,
  Clock,
  Zap,
  Target,
  TrendingUp,
  Shield,
  MessageSquare,
  Mail,
  Globe,
  Smartphone,
} from "lucide-react";

export const automationServices = {
  crm: {
    name: "CRM & Customer Management",
    icon: Users,
    price: "See catalogue pricing below",
    description:
      "Complete customer relationship management and sales automation",
    features: [
      "Custom CRM system development",
      "Lead capture and qualification automation",
      "Sales pipeline and opportunity tracking",
      "Customer communication automation",
      "Reporting and analytics dashboards",
      "Integration with existing tools and platforms",
    ],
    benefits: [],
  },
  workflow: {
    name: "Workflow Automation",
    icon: Workflow,
    price: "See catalogue pricing below",
    description: "Streamline business processes with intelligent automation",
    features: [
      "Custom workflow design and implementation",
      "Document processing and approval flows",
      "Task assignment and tracking automation",
      "Notification and reminder systems",
      "Integration with email, calendar, and tools",
      "Performance monitoring and optimization",
    ],
    benefits: [],
  },
  booking: {
    name: "Booking & Scheduling Systems",
    icon: Calendar,
    price: "See catalogue pricing below",
    description: "Automated appointment scheduling and resource management",
    features: [
      "Online booking system with calendar integration",
      "Automated appointment reminders and confirmations",
      "Resource and staff scheduling optimization",
      "Payment processing and invoice generation",
      "Customer self-service portal",
      "Reporting and capacity planning tools",
    ],
    benefits: [],
  },
  integration: {
    name: "System Integrations",
    icon: Database,
    price: "See catalogue pricing below",
    description: "Connect all your business tools and eliminate data silos",
    features: [
      "API development and third-party integrations",
      "Data synchronization and migration",
      "Custom connector development",
      "Real-time data flows and updates",
      "Error handling and monitoring systems",
      "Security and compliance management",
    ],
    benefits: [],
  },
};

export const caseStudies = [];

export const packages = [
  {
    name: "Automation Starter",
    price: "See catalogue pricing below",
    setup: "£399 setup",
    description:
      "Perfect for small businesses starting their automation journey",
    features: [
      "Single workflow automation",
      "Basic CRM or booking system",
      "Email and calendar integration",
      "Simple reporting dashboard",
      "Staff training and documentation",
      "3 months support and optimization",
    ],
    ideal: ["Small businesses", "Service providers", "Local companies"],
    popular: false,
  },
  {
    name: "Business Growth",
    price: "See catalogue pricing below",
    setup: "£799 setup",
    description: "Comprehensive automation for growing businesses",
    features: [
      "Multiple workflow automation",
      "Advanced CRM with sales pipeline",
      "Multi-system integrations",
      "Custom reporting and analytics",
      "Mobile app and web portals",
      "Priority support and training",
      "6 months optimization",
    ],
    ideal: [
      "Growing businesses",
      "Professional services",
      "Mid-size companies",
    ],
    popular: true,
  },
  {
    name: "Enterprise Solution",
    price: "See catalogue pricing below",
    setup: "Custom setup",
    description: "Complete automation for large organizations",
    features: [
      "Enterprise-wide automation",
      "Custom system development",
      "Advanced integrations and APIs",
      "Multi-location and department support",
      "Advanced security and compliance",
      "Dedicated automation consultant",
      "12 months support and maintenance",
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
    icon: Clock,
    title: "Save Time & Resources",
    description:
      "Automate repetitive tasks and free up your team for strategic work",
  },
  {
    icon: Target,
    title: "Improve Accuracy",
    description:
      "Eliminate human errors and ensure consistent, reliable processes",
  },
  {
    icon: TrendingUp,
    title: "Scale Your Business",
    description:
      "Handle more work with the same team through intelligent automation",
  },
  {
    icon: Shield,
    title: "Ensure Compliance",
    description:
      "Built-in compliance checks and audit trails for regulated industries",
  },
];

export const testimonials = [];
