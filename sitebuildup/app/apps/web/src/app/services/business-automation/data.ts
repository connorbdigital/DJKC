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

export const caseStudies = [
  {
    client: "Thompson Legal Services",
    industry: "Legal Services",
    service: "CRM & Workflow Automation",
    challenge:
      "Law firm struggling with manual client intake, case management, and document processing across 25 staff members",
    solution:
      "Comprehensive CRM with automated client onboarding, document workflow, billing automation, and case tracking system",
    timeline: "16 weeks",
    investment: "£8,500",
    results: [
      "78% reduction in client onboarding time",
      "92% faster document processing",
      "£180K annual savings in administrative costs",
      "Client satisfaction increased by 45%",
      "100% compliance with legal documentation requirements",
    ],
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop&q=80",
    testimonial:
      "The automation system transformed our practice. We can now handle 3x more clients with the same team.",
    author: "Sarah Thompson, Managing Partner",
    metrics: {
      efficiency: "78%",
      processing: "92%",
      savings: "£180K",
      satisfaction: "45%",
    },
  },
  {
    client: "HealthFirst Clinic Network",
    industry: "Healthcare",
    service: "Booking & Patient Management",
    challenge:
      "Multi-location healthcare clinic with complex scheduling, patient flow issues, and manual appointment management",
    solution:
      "Integrated booking system with patient portal, automated reminders, resource optimization, and real-time scheduling",
    timeline: "12 weeks",
    investment: "£6,800",
    results: [
      "89% reduction in missed appointments",
      "67% increase in booking efficiency",
      "£125K annual revenue increase",
      "Patient wait times reduced by 45%",
      "Staff productivity increased by 38%",
    ],
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop&q=80",
    testimonial:
      "Our patients love the new booking system, and our staff can focus on patient care instead of admin work.",
    author: "Dr. Michael Chen, Medical Director",
    metrics: {
      appointments: "89%",
      efficiency: "67%",
      revenue: "£125K",
      productivity: "38%",
    },
  },
  {
    client: "Premier Manufacturing Group",
    industry: "Manufacturing",
    service: "System Integration & Workflow",
    challenge:
      "Manufacturing company with disconnected systems for inventory, production, sales, and accounting creating data silos",
    solution:
      "Complete system integration with automated workflows, real-time inventory tracking, and unified reporting dashboard",
    timeline: "20 weeks",
    investment: "£12,500",
    results: [
      "Real-time visibility across all operations",
      "68% reduction in inventory carrying costs",
      "95% improvement in order fulfillment accuracy",
      "£320K annual operational savings",
      "Decision-making speed increased by 75%",
    ],
    image:
      "https://images.unsplash.com/photo-1565514020179-026b92b84bb6?w=800&h=600&fit=crop&q=80",
    testimonial:
      "Having all our systems connected gives us complete visibility and control over our operations.",
    author: "James Wilson, Operations Manager",
    metrics: {
      visibility: "100%",
      inventory: "68%",
      accuracy: "95%",
      savings: "£320K",
    },
  },
];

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

export const testimonials = [
  {
    text: "Business automation doubled our capacity without hiring additional staff. The ROI was incredible.",
    author: "Rachel Stevens",
    company: "Stevens Consulting Group",
    rating: 5,
  },
  {
    text: "Our workflow automation eliminated bottlenecks and improved our customer response time by 80%.",
    author: "Mark Johnson",
    company: "Johnson & Associates",
    rating: 5,
  },
  {
    text: "The CRM integration gave us complete visibility into our sales pipeline. Revenue increased by 45%.",
    author: "Lisa Chen",
    company: "TechFlow Solutions",
    rating: 5,
  },
];
