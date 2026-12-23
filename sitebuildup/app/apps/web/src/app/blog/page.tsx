// @ts-nocheck
"use client";
import {
  Calendar,
  Clock,
  ArrowRight,
  TrendingUp,
  Brain,
  Code,
  Zap,
  Users,
  Search,
  Tag,
} from "lucide-react";
// Remove the static metadata export since we need "use client" for the newsletter form
// Metadata is set via the head in layout.jsx

// (The "use client" directive is at the top of this file. The stray copy that
// used to sit here, after the imports, is a Turbopack build error — a directive
// must come before any other statement.)
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function BlogPage() {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      if (!res.ok) throw new Error("Failed");
      setNewsletterStatus("subscribed");
    } catch {
      setNewsletterStatus("error");
    }
  };

  const featuredPost = {
    title: "10 AI Automation Tools Every Business Needs in 2026",
    excerpt:
      "Discover the cutting-edge AI tools that are revolutionising business operations and how to implement them for maximum ROI.",
    image:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop",
    date: "January 15, 2026",
    readTime: "8 min read",
    category: "AI Automation",
    slug: "ai-automation-tools-2025",
    featured: true,
  };

  const blogPosts = [
    {
      title: "How to Build a Website in 2026: The Complete Step-by-Step Guide",
      excerpt:
        "The exact 8-step process agencies use — planning, copy, design, technical setup and launch. Follow it yourself or know what good looks like.",
      image:
        "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=600&h=300&fit=crop",
      date: "March 16, 2026",
      readTime: "12 min read",
      category: "Guides",
      slug: "how-to-build-a-website-step-by-step-2026",
      tags: ["Guide", "Web Design", "How To"],
    },
    {
      title: "The Complete SEO Guide for UK Businesses (2026)",
      excerpt:
        "The 8-pillar SEO playbook we run on client sites and our own — technical setup, keywords, content, schema, speed and links.",
      image:
        "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=600&h=300&fit=crop",
      date: "March 23, 2026",
      readTime: "14 min read",
      category: "Guides",
      slug: "seo-guide-uk-2026",
      tags: ["Guide", "SEO", "How To"],
    },
    {
      title: "Page Speed Optimisation Guide: How to Score 90+",
      excerpt:
        "The complete playbook for fast websites — images, JavaScript, fonts, hosting, and the maintenance habit. Exact targets and free tools.",
      image:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=300&fit=crop",
      date: "March 30, 2026",
      readTime: "11 min read",
      category: "Guides",
      slug: "page-speed-optimisation-guide-2026",
      tags: ["Guide", "Performance", "How To"],
    },
    {
      title: "Conversion Rate Optimisation Guide: Turn Visitors into Customers",
      excerpt:
        "Doubling conversion is free money. The 6 CRO principles with exact tactics, benchmarks and free tools to do it yourself.",
      image:
        "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=600&h=300&fit=crop",
      date: "April 6, 2026",
      readTime: "10 min read",
      category: "Guides",
      slug: "conversion-rate-optimisation-guide-2026",
      tags: ["Guide", "CRO", "How To"],
    },
    {
      title: "AI Automation Guide: Implement AI That Pays Back",
      excerpt:
        "Audit, pick one, automate fully, measure, scale. The practical sequence behind AI systems that return their cost in weeks.",
      image:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=300&fit=crop",
      date: "April 13, 2026",
      readTime: "11 min read",
      category: "Guides",
      slug: "ai-automation-guide-uk-2026",
      tags: ["Guide", "AI", "How To"],
    },
    {
      title: "E-commerce Guide: Launch a Store That Actually Sells",
      excerpt:
        "Validation, platform choice, product pages, checkout fixes, trust signals and pre-launch traffic — the complete store playbook.",
      image:
        "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&h=300&fit=crop",
      date: "April 20, 2026",
      readTime: "11 min read",
      category: "Guides",
      slug: "ecommerce-guide-uk-2026",
      tags: ["Guide", "E-commerce", "How To"],
    },
    {
      title: "Mobile App Guide: From Idea to App Store",
      excerpt:
        "Validation, app vs web, MVP scoping, React Native vs native costs, design-first workflow and launch — the complete app playbook.",
      image:
        "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&h=300&fit=crop",
      date: "April 27, 2026",
      readTime: "10 min read",
      category: "Guides",
      slug: "mobile-app-guide-uk-2026",
      tags: ["Guide", "Apps", "How To"],
    },
    {
      title: "Schema Markup Guide: Structured Data That Wins Rich Results",
      excerpt:
        "LocalBusiness, Article, FAQ and Product schema with exact fields, validation and monitoring. The cheat code most sites skip.",
      image:
        "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600&h=300&fit=crop",
      date: "May 4, 2026",
      readTime: "10 min read",
      category: "Guides",
      slug: "schema-markup-guide-2026",
      tags: ["Guide", "Schema", "SEO"],
    },
    {
      title: "AI Search Visibility Guide: Get Cited by ChatGPT & Perplexity",
      excerpt:
        "GEO — Generative Engine Optimisation. AI crawler access, llms.txt, extraction-friendly structure and entity clarity.",
      image:
        "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&h=300&fit=crop",
      date: "May 11, 2026",
      readTime: "11 min read",
      category: "Guides",
      slug: "ai-search-visibility-guide-2026",
      tags: ["Guide", "GEO", "AI Search"],
    },
    {
      title: "Technical SEO Guide: Architecture, Links & Crawlability",
      excerpt:
        "Site architecture, URL structure, internal linking, redirects, crawl budget and monitoring — no new content required.",
      image:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=300&fit=crop",
      date: "May 18, 2026",
      readTime: "12 min read",
      category: "Guides",
      slug: "technical-seo-guide-2026",
      tags: ["Guide", "Technical SEO", "How To"],
    },
    {
      title: "Local SEO Guide: Win the Map Pack and 'Near Me' Searches",
      excerpt:
        "Google Business Profile, NAP consistency, location pages, reviews and citations — the complete local search playbook.",
      image:
        "https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&h=300&fit=crop",
      date: "May 25, 2026",
      readTime: "10 min read",
      category: "Guides",
      slug: "local-seo-guide-uk-2026",
      tags: ["Guide", "Local SEO", "How To"],
    },
    {
      title: "Content Strategy Guide: Topic Clusters & Content That Converts",
      excerpt:
        "Topic clusters, funnel-stage mapping, content anatomy, repurposing and audits — the strategy layer behind blogs that generate enquiries.",
      image:
        "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=600&h=300&fit=crop",
      date: "June 1, 2026",
      readTime: "11 min read",
      category: "Guides",
      slug: "content-strategy-guide-2026",
      tags: ["Guide", "Content", "Strategy"],
    },
    {
      title: "Website Analytics Guide: Turn Data Into Decisions",
      excerpt:
        "GA4 conversion events, Search Console insights, conversion paths and the weekly dashboard habit — the complete measurement system.",
      image:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=300&fit=crop",
      date: "June 8, 2026",
      readTime: "10 min read",
      category: "Guides",
      slug: "website-analytics-guide-2026",
      tags: ["Guide", "Analytics", "GA4"],
    },
    {
      title:
        "Website Design Cost UK 2026: Complete Price Guide (£795–£10,000+)",
      excerpt:
        "How much should you actually pay for a website in the UK in 2026? Real agency prices, freelancer rates, and the traps that make businesses overpay.",
      image:
        "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=600&h=300&fit=crop",
      date: "February 2, 2026",
      readTime: "11 min read",
      category: "Web Development",
      slug: "website-design-cost-uk-2026",
      tags: ["Pricing", "Web Design", "UK"],
    },
    {
      title: "AI Automation Cost UK 2026: Pricing, ROI & What's Worth It",
      excerpt:
        "What UK businesses actually pay for AI automation, the payback periods, and which workflows deliver ROI fastest. Real numbers from £1,497.",
      image:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=300&fit=crop",
      date: "February 9, 2026",
      readTime: "10 min read",
      category: "AI Automation",
      slug: "ai-automation-cost-uk-2026",
      tags: ["AI", "Pricing", "ROI"],
    },
    {
      title:
        "Mobile App Development Cost UK 2026: £4,997 to £50,000+ Explained",
      excerpt:
        "Real prices for iOS and Android apps, what drives cost, React Native vs native, and how to avoid budget blowouts.",
      image:
        "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&h=300&fit=crop",
      date: "February 16, 2026",
      readTime: "10 min read",
      category: "Mobile Development",
      slug: "mobile-app-development-cost-uk-2026",
      tags: ["Apps", "Pricing", "React Native"],
    },
    {
      title:
        "SEO Services Cost UK 2026: Monthly Pricing & What's Worth Paying For",
      excerpt:
        "Agency vs freelancer monthly pricing, what you get at each level, red flags, and realistic timelines to page 1.",
      image:
        "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=600&h=300&fit=crop",
      date: "February 23, 2026",
      readTime: "9 min read",
      category: "SEO & Marketing",
      slug: "seo-services-cost-uk-2026",
      tags: ["SEO", "Pricing", "Marketing"],
    },
    {
      title: "E-commerce Website Cost UK 2026: Shopify vs Custom Pricing Guide",
      excerpt:
        "Shopify, WooCommerce or fully custom? The platform you choose changes your costs by thousands — upfront AND forever.",
      image:
        "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&h=300&fit=crop",
      date: "March 2, 2026",
      readTime: "10 min read",
      category: "E-Commerce",
      slug: "ecommerce-website-cost-uk-2026",
      tags: ["E-commerce", "Shopify", "Pricing"],
    },
    {
      title: "Business Automation Cost UK 2026: Workflow Pricing & Time Saved",
      excerpt:
        "Every repetitive task has a price tag. What automation costs, what each workflow saves, and how to prioritise.",
      image:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=300&fit=crop",
      date: "March 9, 2026",
      readTime: "8 min read",
      category: "AI Automation",
      slug: "business-automation-cost-uk-2026",
      tags: ["Automation", "Pricing", "Workflows"],
    },
    {
      title: "React Native vs Flutter in 2026: Which Framework Wins?",
      excerpt:
        "An unbiased comparison of React Native and Flutter in 2026 — performance, developer experience, ecosystem, and cost analysis for UK businesses.",
      image:
        "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=600&h=300&fit=crop",
      date: "September 28, 2026",
      readTime: "8 min read",
      category: "Mobile Development",
      slug: "react-native-vs-flutter-2026",
      tags: ["React Native", "Flutter", "Mobile Apps"],
    },
    {
      title:
        "Stripe vs PayPal in 2026: Which Payment Gateway is Best for UK Businesses?",
      excerpt:
        "Comprehensive comparison of Stripe and PayPal — pricing, integration, customer trust, payout speed, and when to use each for your online business.",
      image:
        "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&h=300&fit=crop",
      date: "September 22, 2026",
      readTime: "7 min read",
      category: "E-Commerce",
      slug: "stripe-vs-paypal-2026",
      tags: ["Stripe", "PayPal", "Payments"],
    },
    {
      title: "Web Accessibility in 2026: WCAG 2.2 Compliance Made Simple",
      excerpt:
        "Everything UK businesses need to know about web accessibility — WCAG 2.2 requirements, legal compliance, testing tools, and quick wins for better UX.",
      image:
        "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=600&h=300&fit=crop",
      date: "September 15, 2026",
      readTime: "10 min read",
      category: "Web Development",
      slug: "web-accessibility-wcag-2026",
      tags: ["Accessibility", "WCAG", "Compliance"],
    },
    {
      title: "React vs Next.js: Complete Guide for 2026",
      excerpt:
        "Understanding when to use React or Next.js for your projects. A comprehensive comparison with real-world examples.",
      image:
        "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&h=300&fit=crop",
      date: "February 10, 2026",
      readTime: "6 min read",
      category: "Web Development",
      slug: "react-vs-nextjs-guide",
      tags: ["React", "Next.js", "JavaScript"],
    },
    {
      title: "The Future of Web Development: 2026 Trends",
      excerpt:
        "Exploring the latest trends shaping web development including AI integration, WebAssembly, and edge computing.",
      image:
        "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=300&fit=crop",
      date: "February 5, 2026",
      readTime: "7 min read",
      category: "Industry Trends",
      slug: "future-of-web-development-2025-beyond",
      tags: ["Trends", "AI", "WebAssembly"],
    },
    {
      title: "Building Scalable Mobile Apps with React Native",
      excerpt:
        "Best practices for creating high-performance mobile applications that scale with your business growth.",
      image:
        "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&h=300&fit=crop",
      date: "January 28, 2026",
      readTime: "9 min read",
      category: "Mobile Development",
      slug: "mobile-app-vs-web-app-2025",
      tags: ["React Native", "Mobile", "Performance"],
    },
    {
      title: "Case Study: 300% Revenue Increase with AI Integration",
      excerpt:
        "How we helped TechStart UK transform their business with custom AI automation — from £42k to £127k monthly revenue.",
      image:
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=300&fit=crop",
      date: "January 20, 2026",
      readTime: "12 min read",
      category: "Case Studies",
      slug: "techstart-ai-case-study",
      tags: ["Case Study", "AI", "ROI"],
    },
    {
      title: "17 Proven Ways to Increase Your Website Conversion Rate",
      excerpt:
        "The average UK website converts at 1.5%. These evidence-based tactics will multiply your leads without spending more on ads.",
      image:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=300&fit=crop",
      date: "January 15, 2026",
      readTime: "14 min read",
      category: "SEO & Marketing",
      slug: "increase-website-conversion-rate-2025",
      tags: ["CRO", "Conversion", "Growth"],
    },
    {
      title: "Web Authentication Best Practices 2025",
      excerpt:
        "74% of UK data breaches involve weak credentials. Here's how to secure your website before it becomes a target.",
      image:
        "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600&h=300&fit=crop",
      date: "January 5, 2026",
      readTime: "10 min read",
      category: "Security",
      slug: "secure-web-authentication",
      tags: ["Security", "Authentication", "OAuth"],
    },
    {
      title: "SEO for Modern Web Applications in 2026",
      excerpt:
        "Advanced SEO strategies for React and Next.js applications. Technical SEO, Core Web Vitals, and more.",
      image:
        "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=600&h=300&fit=crop",
      date: "December 28, 2025",
      readTime: "10 min read",
      category: "SEO & Marketing",
      slug: "seo-mistakes-killing-your-rankings-2025",
      tags: ["SEO", "Performance", "Marketing"],
    },
  ];

  const categories = [
    {
      name: "AI Automation",
      count: 8,
      icon: Brain,
      color: "from-[#F59E0B] to-[#EF4444]",
    },
    {
      name: "Web Development",
      count: 12,
      icon: Code,
      color: "from-[#9333EA] to-[#4F46E5]",
    },
    {
      name: "Mobile Development",
      count: 6,
      icon: Zap,
      color: "from-[#06B6D4] to-[#3B82F6]",
    },
    {
      name: "Case Studies",
      count: 4,
      icon: TrendingUp,
      color: "from-[#10B981] to-[#059669]",
    },
    {
      name: "Industry Trends",
      count: 5,
      icon: Users,
      color: "from-[#8B5CF6] to-[#7C3AED]",
    },
    {
      name: "SEO & Marketing",
      count: 7,
      icon: Search,
      color: "from-[#EC4899] to-[#BE185D]",
    },
  ];

  const getCategoryIcon = (category) => {
    const categoryData = categories.find((cat) => cat.name === category);
    return categoryData ? categoryData.icon : Tag;
  };

  const getCategoryColor = (category) => {
    const categoryData = categories.find((cat) => cat.name === category);
    return categoryData ? categoryData.color : "from-[#9333EA] to-[#4F46E5]";
  };

  // Category cards act as filters (category pages don't exist as routes)
  const handleCategoryClick = (categoryName) => {
    setActiveFilter(categoryName);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] relative overflow-hidden">
      <Header />
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#9333EA]/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/3 w-72 h-72 bg-[#4F46E5]/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 pt-24 pb-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
              <Brain className="w-4 h-4 text-[#9333EA] mr-2" />
              <span className="text-sm text-white/90 font-medium">
                Expert Insights & Tutorials
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
              AI & Web Development
              <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                Blog
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto">
              Stay ahead with expert insights on AI automation, web development,
              mobile apps, and digital transformation. Get practical tips from
              industry leaders.
            </p>

            {/* Indexable intro with internal links to money pages */}
            <div className="mt-8 max-w-3xl mx-auto text-left backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
              <h2 className="text-white font-bold text-lg mb-3">
                Practical guides for UK businesses
              </h2>
              <p className="text-white/70 text-sm leading-relaxed mb-4">
                Every guide is written from real client work — the same
                playbooks we use when building{" "}
                <a
                  href="/services/website-design"
                  className="text-[#C084FC] hover:text-white underline"
                >
                  conversion-focused websites
                </a>
                ,{" "}
                <a
                  href="/services/mobile-apps"
                  className="text-[#C084FC] hover:text-white underline"
                >
                  mobile apps
                </a>{" "}
                and{" "}
                <a
                  href="/services/ai-automation"
                  className="text-[#C084FC] hover:text-white underline"
                >
                  AI automation systems
                </a>{" "}
                for UK businesses. Start with our{" "}
                <a
                  href="/blog/website-design-cost-uk-2026"
                  className="text-[#C084FC] hover:text-white underline"
                >
                  2026 website pricing guide
                </a>{" "}
                or the{" "}
                <a
                  href="/blog/seo-guide-uk-2026"
                  className="text-[#C084FC] hover:text-white underline"
                >
                  complete SEO playbook
                </a>
                , then{" "}
                <a
                  href="/book-consultation"
                  className="text-[#C084FC] hover:text-white underline"
                >
                  book a free strategy call
                </a>{" "}
                when you're ready to put it into practice.
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "View services & pricing", href: "/services" },
                  { label: "Free website audit", href: "/competitor-checker" },
                  {
                    label: "Build a bundle & save 25%",
                    href: "/bundle-builder",
                  },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-xs font-semibold bg-white/5 border border-white/10 hover:border-[#9333EA]/50 hover:bg-white/10 text-white/80 hover:text-white px-3 py-1.5 rounded-full transition-all"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Featured Post */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-white mb-8 flex items-center">
              <TrendingUp className="w-6 h-6 mr-2 text-[#9333EA]" />
              Featured Article
            </h2>

            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl overflow-hidden hover:bg-white/20 transition-all duration-300 hover:scale-105">
              <div className="grid md:grid-cols-2 gap-0">
                <div className="relative h-64 md:h-full">
                  <img
                    src={featuredPost.image}
                    alt={featuredPost.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4">
                    <span
                      className={`bg-linear-to-r ${getCategoryColor(featuredPost.category)} px-3 py-1 rounded-full text-white text-sm font-medium`}
                    >
                      {featuredPost.category}
                    </span>
                  </div>
                </div>

                <div className="p-8">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    {featuredPost.title}
                  </h3>
                  <p className="text-white/70 mb-6 leading-relaxed">
                    {featuredPost.excerpt}
                  </p>

                  <div className="flex items-center text-white/60 text-sm mb-6 space-x-4">
                    <div className="flex items-center space-x-1">
                      <Calendar size={14} />
                      <span>{featuredPost.date}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock size={14} />
                      <span>{featuredPost.readTime}</span>
                    </div>
                  </div>

                  <a
                    href={`/blog/${featuredPost.slug}`}
                    className="inline-flex items-center bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 space-x-2"
                  >
                    <span>Read Article</span>
                    <ArrowRight size={16} />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Blog Posts */}
            <div className="lg:col-span-3">
              <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
                <h2 className="text-2xl font-bold text-white">
                  Latest Articles
                </h2>
                {/* Filter tabs */}
                <div className="flex flex-wrap gap-2">
                  {["All", "Guides", "Pricing"].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setActiveFilter(filter)}
                      className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 border ${
                        activeFilter === filter
                          ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white border-[#9333EA]"
                          : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {blogPosts
                  .filter((post) => {
                    if (activeFilter === "All") return true;
                    if (activeFilter === "Guides")
                      return (
                        post.category === "Guides" ||
                        post.tags?.includes("Guide")
                      );
                    if (activeFilter === "Pricing")
                      return post.tags?.includes("Pricing");
                    // Category sidebar filters match the post's category
                    return post.category === activeFilter;
                  })
                  .map((post, index) => {
                    const CategoryIcon = getCategoryIcon(post.category);
                    const categoryColor = getCategoryColor(post.category);

                    return (
                      <article
                        key={index}
                        className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl overflow-hidden hover:bg-white/20 transition-all duration-300 hover:scale-105 group"
                      >
                        <div className="relative h-48">
                          <img
                            src={post.image}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute top-4 left-4">
                            <span
                              className={`bg-linear-to-r ${categoryColor} px-2 py-1 rounded-lg text-white text-xs font-medium flex items-center space-x-1`}
                            >
                              <CategoryIcon size={12} />
                              <span>{post.category}</span>
                            </span>
                          </div>
                        </div>

                        <div className="p-6">
                          <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#9333EA] transition-colors duration-200">
                            {post.title}
                          </h3>
                          <p className="text-white/70 text-sm mb-4 line-clamp-2">
                            {post.excerpt}
                          </p>

                          <div className="flex items-center text-white/60 text-xs mb-4 space-x-3">
                            <div className="flex items-center space-x-1">
                              <Calendar size={12} />
                              <span>{post.date}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock size={12} />
                              <span>{post.readTime}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {post.tags.map((tag, tagIndex) => (
                              <span
                                key={tagIndex}
                                className="bg-white/10 text-white/70 px-2 py-1 rounded-sm text-xs"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>

                          <a
                            href={`/blog/${post.slug}`}
                            className="text-[#9333EA] hover:text-[#7C3AED] font-medium text-sm flex items-center space-x-1 group-hover:translate-x-1 transition-transform duration-200"
                          >
                            <span>Read More</span>
                            <ArrowRight size={14} />
                          </a>
                        </div>
                      </article>
                    );
                  })}
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-8">
                {/* Categories */}
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-white mb-4">
                    Categories
                  </h3>
                  <div className="space-y-3">
                    {categories.map((category, index) => {
                      const Icon = category.icon;
                      const isActive = activeFilter === category.name;
                      return (
                        <button
                          key={index}
                          onClick={() => handleCategoryClick(category.name)}
                          className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 group ${
                            isActive ? "bg-white/15" : "hover:bg-white/10"
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <div
                              className={`w-8 h-8 bg-linear-to-r ${category.color} rounded-lg flex items-center justify-center`}
                            >
                              <Icon size={16} className="text-white" />
                            </div>
                            <span className="text-white/80 group-hover:text-white transition-colors duration-200">
                              {category.name}
                            </span>
                          </div>
                          <span className="text-white/60 text-sm">
                            {category.count}
                          </span>
                        </button>
                      );
                    })}
                    {activeFilter !== "All" && (
                      <button
                        onClick={() => setActiveFilter("All")}
                        className="w-full text-center text-[#9333EA] hover:text-[#C084FC] text-xs font-medium pt-2"
                      >
                        Clear filter — show all articles
                      </button>
                    )}
                  </div>
                </div>

                {/* Newsletter */}
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-white mb-4">
                    Stay Updated
                  </h3>
                  <p className="text-white/70 text-sm mb-4">
                    Get the latest insights on AI, web development, and digital
                    transformation.
                  </p>
                  <div className="space-y-3">
                    <form onSubmit={handleNewsletterSubmit}>
                      <input
                        type="email"
                        placeholder="Enter your email"
                        value={newsletterEmail}
                        onChange={(e) => setNewsletterEmail(e.target.value)}
                        className="w-full bg-white/10 border border-white/20 text-white placeholder-white/50 px-4 py-2 rounded-xl focus:outline-hidden focus:border-[#9333EA]"
                      />
                      <button
                        type="submit"
                        className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-2 rounded-xl font-medium hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
                      >
                        {newsletterStatus === "subscribed"
                          ? "Subscribed! ✓"
                          : "Subscribe"}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
      <Footer />
    </div>
  );
}
