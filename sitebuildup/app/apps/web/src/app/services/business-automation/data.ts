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
    price: "From £1,497",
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
    benefits: [
      { icon: TrendingUp, text: "Increase sales conversion by 35%" },
      { icon: Clock, text: "Save 15+ hours per week on admin tasks" },
    ],
  },
  workflow: {
    name: "Workflow Automation",
    icon: Workflow,
    price: "From £1,497",
    description: "Streamline business processes with intelligent automation",
    features: [
      "Custom workflow design and implementation",
      "Document processing and approval flows",
      "Task assignment and tracking automation",
      "Notification and reminder systems",
      "Integration with email, calendar, and tools",
      "Performance monitoring and optimization",
    ],
    benefits: [
      { icon: Zap, text: "Reduce manual work by up to 70%" },
      { icon: Target, text: "Improve process accuracy by 95%" },
    ],
  },
  booking: {
    name: "Booking & Scheduling Systems",
    icon: Calendar,
    price: "From £795",
    description: "Automated appointment scheduling and resource management",
    features: [
      "Online booking system with calendar integration",
      "Automated appointment reminders and confirmations",
      "Resource and staff scheduling optimization",
      "Payment processing and invoice generation",
      "Customer self-service portal",
      "Reporting and capacity planning tools",
    ],
    benefits: [
      { icon: Users, text: "Reduce no-shows by 80%" },
      { icon: BarChart3, text: "Increase booking efficiency by 60%" },
    ],
  },
  integration: {
    name: "System Integrations",
    icon: Database,
    price: "From £1,295",
    description: "Connect all your business tools and eliminate data silos",
    features: [
      "API development and third-party integrations",
      "Data synchronization and migration",
      "Custom connector development",
      "Real-time data flows and updates",
      "Error handling and monitoring systems",
      "Security and compliance management",
    ],
    benefits: [
      { icon: Shield, text: "Eliminate data entry errors" },
      { icon: Clock, text: "Real-time data across all systems" },
    ],
  },
};

/* Removed on 22 December 2026: this array held invented clients, quotes and
   revenue figures. The page renders components/case-studies/ProofSection instead,
   which says plainly that nothing is published yet. Real entries come from
   CASE_STUDIES in data/business.ts. */

export const packages = [
  {
    name: "Automation Starter",
    price: "£795-£1,495",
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
    price: "£1,495-£3,995",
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
    price: "From £5,995",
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

/* Removed on 22 December 2026: this array held invented clients, quotes and
   revenue figures. The page renders components/case-studies/ProofSection instead,
   which says plainly that nothing is published yet. Real entries come from
   CASE_STUDIES in data/business.ts. */
