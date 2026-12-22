// @ts-nocheck
"use client";

import {
  Code,
  Palette,
  Smartphone,
  Zap,
  Shield,
  BarChart3,
} from "lucide-react";

// Pricing Calculator Data
export const calculatorServices = {
  native: {
    name: "Native iOS/Android",
    basePrice: 4995,
    features: [
      { name: "Cross-platform Development", price: 0 },
      { name: "Push Notifications", price: 500 },
      { name: "In-app Purchases", price: 800 },
      { name: "Social Media Integration", price: 600 },
      { name: "Offline Functionality", price: 1200 },
      { name: "Camera/Photo Features", price: 900 },
      { name: "GPS/Location Services", price: 700 },
    ],
    complexity: {
      basic: {
        multiplier: 1,
        description: "Simple utility app with basic features",
      },
      intermediate: {
        multiplier: 1.6,
        description: "Multi-feature app with user accounts",
      },
      advanced: {
        multiplier: 2.4,
        description: "Complex app with real-time features",
      },
    },
    timeline: {
      standard: { multiplier: 1, description: "12-16 weeks development" },
      rush: { multiplier: 1.4, description: "8-12 weeks development" },
    },
    integrationCost: 400,
  },
  hybrid: {
    name: "Cross-Platform App",
    basePrice: 3495,
    features: [
      { name: "Single Codebase", price: 0 },
      { name: "Native Performance", price: 0 },
      { name: "Push Notifications", price: 400 },
      { name: "Device Camera Access", price: 600 },
      { name: "Biometric Authentication", price: 800 },
      { name: "Payment Integration", price: 1000 },
      { name: "Real-time Sync", price: 1200 },
    ],
    complexity: {
      basic: { multiplier: 1, description: "Simple cross-platform app" },
      intermediate: {
        multiplier: 1.5,
        description: "Feature-rich hybrid app",
      },
      advanced: { multiplier: 2.2, description: "Enterprise-grade solution" },
    },
    timeline: {
      standard: { multiplier: 1, description: "8-12 weeks development" },
      rush: { multiplier: 1.3, description: "6-10 weeks development" },
    },
    integrationCost: 350,
  },
  webapp: {
    name: "Progressive Web App",
    basePrice: 2495,
    features: [
      { name: "App Store Ready", price: 0 },
      { name: "Offline Capabilities", price: 400 },
      { name: "Push Notifications", price: 300 },
      { name: "Device Hardware Access", price: 600 },
      { name: "App-like Experience", price: 0 },
      { name: "Cross-platform Compatibility", price: 0 },
      { name: "Easy Updates", price: 0 },
    ],
    complexity: {
      basic: { multiplier: 1, description: "Standard PWA features" },
      intermediate: {
        multiplier: 1.4,
        description: "Advanced PWA capabilities",
      },
      advanced: {
        multiplier: 1.9,
        description: "Native-like PWA experience",
      },
    },
    timeline: {
      standard: { multiplier: 1, description: "6-10 weeks development" },
      rush: { multiplier: 1.2, description: "4-8 weeks development" },
    },
    integrationCost: 250,
  },
};

// Technology Stack
export const technologies = [
  {
    name: "React Native",
    icon: Code,
    description: "Cross-platform development with native performance",
    benefits: ["Single codebase", "Native UI components", "Hot reloading"],
  },
  {
    name: "Flutter",
    icon: Palette,
    description: "Google's UI toolkit for beautiful, natively compiled apps",
    benefits: ["Fast development", "Custom widgets", "High performance"],
  },
  {
    name: "Swift & Kotlin",
    icon: Smartphone,
    description: "Native iOS and Android development languages",
    benefits: [
      "Platform optimization",
      "Full hardware access",
      "Best performance",
    ],
  },
  {
    name: "Firebase",
    icon: Zap,
    description: "Real-time database and backend services",
    benefits: ["Real-time sync", "User authentication", "Cloud storage"],
  },
  {
    name: "App Security",
    icon: Shield,
    description: "Enterprise-grade security and data protection",
    benefits: ["Data encryption", "Secure authentication", "GDPR compliance"],
  },
  {
    name: "Analytics & Monitoring",
    icon: BarChart3,
    description: "Track app performance and user behavior",
    benefits: ["Usage analytics", "Crash reporting", "Performance monitoring"],
  },
];

// App Categories & Demos
export const appDemos = {
  ecommerce: {
    name: "E-commerce App",
    description:
      "Complete shopping experience with cart, payments, and order tracking",
    features: [
      "Product catalog",
      "Secure payments",
      "Order tracking",
      "Push notifications",
    ],
    screens: ["Product list", "Product details", "Shopping cart", "Checkout"],
  },
  social: {
    name: "Social Media App",
    description:
      "Connect users with messaging, posts, and real-time interactions",
    features: [
      "User profiles",
      "Real-time chat",
      "Photo sharing",
      "Social feeds",
    ],
    screens: ["Feed", "Chat", "Profile", "Camera"],
  },
  fitness: {
    name: "Fitness Tracker",
    description: "Health and wellness app with tracking and goal setting",
    features: [
      "Activity tracking",
      "Goal setting",
      "Progress charts",
      "Social sharing",
    ],
    screens: ["Dashboard", "Workout", "Stats", "Profile"],
  },
  business: {
    name: "Business App",
    description: "Productivity and workflow management for teams",
    features: [
      "Task management",
      "Team collaboration",
      "Document sharing",
      "Analytics",
    ],
    screens: ["Dashboard", "Tasks", "Calendar", "Reports"],
  },
};

// Development Process
export const developmentProcess = [
  {
    step: 1,
    title: "Discovery & Strategy",
    description:
      "Define app requirements, target audience, and platform strategy",
    duration: "1-2 weeks",
    deliverables: ["Project roadmap", "Technical specs", "UI/UX wireframes"],
  },
  {
    step: 2,
    title: "Design & Prototyping",
    description: "Create stunning UI designs and interactive prototypes",
    duration: "2-3 weeks",
    deliverables: ["App designs", "Interactive prototype", "Style guide"],
  },
  {
    step: 3,
    title: "Development",
    description: "Build your app with clean code and regular testing",
    duration: "8-16 weeks",
    deliverables: ["Beta app", "Weekly updates", "Testing builds"],
  },
  {
    step: 4,
    title: "Testing & Launch",
    description: "Thorough testing and App Store submission",
    duration: "2-3 weeks",
    deliverables: ["QA testing", "App Store submission", "Launch support"],
  },
  {
    step: 5,
    title: "Support & Updates",
    description: "Ongoing maintenance, updates, and feature additions",
    duration: "Ongoing",
    deliverables: ["Bug fixes", "OS updates", "New features"],
  },
];

// Case Studies
export const caseStudies = [
  {
    client: "FitLife Pro",
    industry: "Health & Fitness",
    challenge: "Local gym chain needed digital transformation during pandemic",
    solution:
      "Comprehensive fitness app with live classes and personal training",
    results: [
      "50K+ app downloads in 6 months",
      "85% user retention rate",
      "300% increase in online memberships",
      "£120K monthly recurring revenue",
    ],
    image:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop&q=80",
    testimonial:
      "The app completely transformed our business. We went from struggling to thriving with a digital-first approach.",
    author: "Marcus Thompson, CEO",
  },
  {
    client: "ShopLocal",
    industry: "E-commerce",
    challenge:
      "Independent retailers needed platform to compete with large chains",
    solution: "Multi-vendor marketplace app with local delivery integration",
    results: [
      "200+ local businesses onboarded",
      "£2.5M GMV in first year",
      "45% of users order weekly",
      "95% customer satisfaction rate",
    ],
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop&q=80",
    testimonial:
      "This app saved our business during lockdown and now generates more revenue than our physical store.",
    author: "Sarah Chen, Store Owner",
  },
  {
    client: "TaskMaster Pro",
    industry: "Productivity",
    challenge:
      "Remote teams needed better collaboration and project management",
    solution:
      "Enterprise productivity app with real-time collaboration features",
    results: [
      "10K+ business users",
      "40% improvement in team efficiency",
      "99.9% uptime reliability",
      "Featured in App Store Business",
    ],
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop&q=80",
    testimonial:
      "TaskMaster Pro has become essential to our operations. It's intuitive, powerful, and our teams love it.",
    author: "David Rodriguez, CTO",
  },
];

// Testimonials
export const testimonials = [
  {
    text: "The app exceeded our expectations. Professional development, on-time delivery, and excellent post-launch support.",
    author: "Jennifer Walsh",
    company: "Wellness Studio",
    rating: 5,
    appType: "Fitness App",
  },
  {
    text: "From concept to App Store, the process was smooth and collaborative. Our users love the app!",
    author: "Michael Brown",
    company: "Brown's Bakery",
    rating: 5,
    appType: "E-commerce App",
  },
  {
    text: "The technical expertise and attention to detail was outstanding. Highly recommend for any mobile project.",
    author: "Lisa Kim",
    company: "StartupTech",
    rating: 5,
    appType: "Business App",
  },
];

// Benefits of Mobile Apps
export const benefits = [
  {
    icon: Smartphone,
    title: "Reach More Customers",
    description:
      "Connect with customers on the device they use most — their smartphone. 88% of mobile time is spent in apps.",
  },
  {
    icon: Zap,
    title: "Boost Engagement",
    description:
      "Apps drive 3x higher conversion rates than mobile websites and keep users coming back with push notifications.",
  },
  {
    icon: BarChart3,
    title: "Grow Revenue",
    description:
      "Mobile apps generate billions in revenue annually. Add new income streams through in-app purchases and subscriptions.",
  },
  {
    icon: Shield,
    title: "Build Brand Loyalty",
    description:
      "A great app keeps your brand in your customer's pocket 24/7, building deeper loyalty and trust.",
  },
];

// Mobile Services Overview
export const mobileServices = {
  native: {
    name: "Native iOS & Android",
    icon: Smartphone,
    price: "From £4,995",
    description:
      "Built specifically for iOS and Android using Swift and Kotlin, native apps deliver the best performance and user experience for your platform.",
    benefits: [
      { icon: Zap, text: "Maximum performance and speed" },
      { icon: Shield, text: "Full access to device hardware" },
      { icon: BarChart3, text: "Best App Store ranking potential" },
    ],
    features: [
      "Native UI components",
      "Offline functionality",
      "Push notifications",
      "Device hardware access",
      "App Store submission",
      "3 months support",
    ],
  },
  hybrid: {
    name: "Cross-Platform App",
    icon: Code,
    price: "From £3,495",
    description:
      "Build once, deploy to both iOS and Android using React Native or Flutter. Cost-effective with near-native performance.",
    benefits: [
      { icon: Zap, text: "Single codebase, two platforms" },
      { icon: Shield, text: "Faster time to market" },
      { icon: BarChart3, text: "Lower development cost" },
    ],
    features: [
      "iOS + Android from one codebase",
      "Native-like performance",
      "Shared business logic",
      "Consistent UI/UX",
      "App Store submission",
      "6 months support",
    ],
  },
  pwa: {
    name: "Progressive Web App",
    icon: BarChart3,
    price: "From £2,495",
    description:
      "A web app that behaves like a native app — installable, offline-capable, and fast. Great for content-driven or service businesses.",
    benefits: [
      { icon: Zap, text: "No App Store required" },
      { icon: Shield, text: "Works on any device" },
      { icon: BarChart3, text: "Easy to update and maintain" },
    ],
    features: [
      "Installable to home screen",
      "Offline mode",
      "Push notifications",
      "Fast loading",
      "Cross-browser compatible",
      "Easy updates",
    ],
  },
};

// Pricing Packages
export const packages = [
  {
    name: "MVP Starter",
    price: "From £3,995",
    setup: "6–8 week delivery",
    description:
      "Perfect for validating your app idea with a focused set of core features.",
    popular: false,
    features: [
      "Single platform (iOS or Android)",
      "Up to 5 core screens",
      "User authentication",
      "Basic push notifications",
      "App Store submission",
      "1 month post-launch support",
    ],
    ideal: ["Startups", "Proof of concept", "Early-stage apps"],
  },
  {
    name: "Professional",
    price: "From £7,995",
    setup: "10–14 week delivery",
    description:
      "The complete package for businesses ready to launch a polished, feature-rich app.",
    popular: true,
    features: [
      "iOS + Android (cross-platform)",
      "Custom UI/UX design",
      "User accounts & profiles",
      "Payment integration",
      "Push notifications",
      "Backend API",
      "Analytics dashboard",
      "6 months support",
    ],
    ideal: ["Growing businesses", "Customer-facing apps", "E-commerce"],
  },
  {
    name: "Enterprise",
    price: "From £14,995",
    setup: "16–24 week delivery",
    description:
      "Bespoke enterprise-grade mobile solution with full scalability and integrations.",
    popular: false,
    features: [
      "iOS + Android native builds",
      "Complex integrations (ERP, CRM)",
      "Offline sync capability",
      "Admin dashboard",
      "Scalable cloud backend",
      "Custom analytics",
      "Security & compliance",
      "12 months SLA",
    ],
    ideal: ["Large organisations", "Complex workflows", "Regulated industries"],
  },
];
