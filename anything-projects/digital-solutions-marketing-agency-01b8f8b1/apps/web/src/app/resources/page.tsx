// @ts-nocheck
"use client";
import { useState } from "react";
import {
  FileText,
  Download,
  Clock,
  Search,
  BookOpen,
  Lightbulb,
  TrendingUp,
  BarChart,
  ExternalLink,
} from "lucide-react";

// Email gate — captures lead before download
function DownloadGate({ resource, onClose, onProceed }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/waitlist/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          waitlist_type: "resource_download",
          marketing_service: `resource-${resource.id}`,
          message: `Downloaded: ${resource.title}`,
        }),
      });
      if (!res.ok) throw new Error("Submission failed");
      // Fire welcome email (non-blocking)
      fetch("/api/email-drip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "welcome", email, name }),
      }).catch(() => {});
      onProceed();
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-xs z-[100] flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-[#0f0f20] border border-white/15 rounded-3xl p-8 max-w-md w-full shadow-2xl">
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto bg-linear-to-br from-[#9333EA] to-[#4F46E5] rounded-2xl flex items-center justify-center mb-4">
            <Download size={24} className="text-white" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">
            {resource.title}
          </h3>
          <p className="text-white/60 text-sm">
            Enter your details for instant free access.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Your first name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
          />
          <input
            type="email"
            placeholder="Your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "Getting your copy..." : "Get Free Access →"}
          </button>
          <p className="text-white/30 text-xs text-center">
            No spam. Unsubscribe any time.
          </p>
        </form>
      </div>
    </div>
  );
}

export default function ResourcesPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [gateResource, setGateResource] = useState(null);

  const categories = [
    { id: "all", name: "All Resources", icon: BookOpen },
    { id: "guides", name: "Guides", icon: FileText },
    { id: "templates", name: "Templates", icon: Download },
    { id: "insights", name: "Industry Insights", icon: Lightbulb },
    { id: "case-studies", name: "Case Studies", icon: BarChart },
    { id: "tips", name: "Tips & Tricks", icon: TrendingUp },
  ];

  const resources = [
    {
      id: 1,
      title: "Complete Guide to Website SEO in 2026",
      description:
        "Everything you need to dominate search engines in 2026 — from Core Web Vitals and AI-generated search to technical audits and content strategy. Includes a step-by-step checklist.",
      category: "guides",
      type: "Guide",
      readTime: "14 min read",
      downloadUrl: "/api/resources/download/1",
      image:
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop&q=80",
      tags: ["SEO", "Marketing", "Growth"],
      featured: true,
    },
    {
      id: 2,
      title: "Website Design Checklist — 2026 Edition",
      description:
        "A comprehensive 60-point checklist covering accessibility, performance, UX, conversion design, mobile-first layout, and brand consistency for modern websites.",
      category: "templates",
      type: "Template",
      readTime: "Download",
      downloadUrl: "/api/resources/download/2",
      image:
        "https://images.unsplash.com/photo-1558655146-d09347e92766?w=800&h=600&fit=crop&q=80",
      tags: ["Design", "UX", "Checklist"],
      featured: false,
    },
    {
      id: 3,
      title: "E-commerce CRO Playbook 2026",
      description:
        "How we increased conversion rates by up to 340% for e-commerce clients through strategic UX improvements, A/B testing, and checkout optimisation — with a replicable framework you can apply.",
      category: "case-studies",
      type: "Case Study",
      readTime: "10 min read",
      downloadUrl: "/api/resources/download/3",
      image:
        "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop&q=80",
      tags: ["E-commerce", "CRO", "Results"],
      featured: true,
    },
    {
      id: 4,
      title: "AI Tools Transforming Digital Marketing in 2026",
      description:
        "A practical look at the AI tools reshaping how businesses market, automate, and convert — including tools for content, ads, personalisation, and customer retention.",
      category: "insights",
      type: "Industry Insight",
      readTime: "7 min read",
      downloadUrl: "/api/resources/download/4",
      image:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=600&fit=crop&q=80",
      tags: ["AI", "Marketing", "Technology"],
      featured: false,
    },
    {
      id: 5,
      title: "90-Day Social Media Content Calendar Template",
      description:
        "Plan 3 months of social content across LinkedIn, Instagram, and X with our structured weekly planner — includes post ideas, caption formulas, and engagement hooks for 2026.",
      category: "templates",
      type: "Template",
      readTime: "Download",
      downloadUrl: "/api/resources/download/5",
      image:
        "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800&h=600&fit=crop&q=80",
      tags: ["Social Media", "Planning", "Template"],
      featured: false,
    },
    {
      id: 6,
      title: "10 Website Performance Wins for 2026",
      description:
        "Fast sites rank higher and convert better. This guide covers 10 proven techniques to cut load times, improve Core Web Vitals, and deliver a smooth experience on every device.",
      category: "tips",
      type: "Tips",
      readTime: "5 min read",
      downloadUrl: "/api/resources/download/6",
      image:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop&q=80",
      tags: ["Performance", "UX", "Technical"],
      featured: false,
    },
    {
      id: 7,
      title: "Local Business Digital Marketing Playbook 2026",
      description:
        "A step-by-step guide for UK local businesses to build a strong online presence — covering Google Business Profile, local SEO, paid ads, and review generation strategies.",
      category: "guides",
      type: "Guide",
      readTime: "15 min read",
      downloadUrl: "/api/resources/download/7",
      image:
        "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&h=600&fit=crop&q=80",
      tags: ["Local SEO", "Small Business", "Marketing"],
      featured: false,
    },
    {
      id: 8,
      title: "B2B SaaS Growth Case Study 2026",
      description:
        "How a B2B SaaS client scaled their platform and improved onboarding, retention, and referrals — a breakdown of the strategy, tools, and measurable outcomes over 9 months.",
      category: "case-studies",
      type: "Case Study",
      readTime: "10 min read",
      downloadUrl: "/api/resources/download/8",
      image:
        "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=600&fit=crop&q=80",
      tags: ["SaaS", "Growth", "B2B"],
      featured: true,
    },
    {
      id: 9,
      title: "Business Automation ROI Calculator & Guide",
      description:
        "Understand which business processes are worth automating, calculate your potential time and cost savings, and get a prioritised action plan for implementing workflow automation.",
      category: "guides",
      type: "Guide",
      readTime: "8 min read",
      downloadUrl: "/api/resources/download/9",
      image:
        "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=800&h=600&fit=crop&q=80",
      tags: ["Automation", "ROI", "Workflow"],
      featured: true,
    },
    {
      id: 10,
      title: "Mobile App Launch Checklist 2026",
      description:
        "Everything you need to prepare for a successful app launch — from App Store optimisation and beta testing to press outreach, onboarding flows, and post-launch analytics setup.",
      category: "templates",
      type: "Template",
      readTime: "Download",
      downloadUrl: "/api/resources/download/10",
      image:
        "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=600&fit=crop&q=80",
      tags: ["Mobile App", "Launch", "Checklist"],
      featured: false,
    },
  ];

  const handleDownload = (resource) => {
    setGateResource(resource);
  };

  const handleGatedDownload = (resource) => {
    setGateResource(null);
    window.open(resource.downloadUrl, "_blank");
  };

  const filteredResources = resources.filter((resource) => {
    const matchesCategory =
      selectedCategory === "all" || resource.category === selectedCategory;
    const matchesSearch =
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.tags.some((tag) =>
        tag.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    return matchesCategory && matchesSearch;
  });

  const featuredResources = resources.filter((resource) => resource.featured);

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      {/* Header Section */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 to-[#4F46E5]/5 pointer-events-none" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-sm text-white/70 mb-6">
              <Download size={14} className="text-[#9333EA]" />
              Free downloads — updated for 2026
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
              Resource{" "}
              <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                Centre
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-8">
              Free guides, templates, insights, and case studies to help grow
              your business in 2026
            </p>
            <div className="max-w-md mx-auto relative">
              <Search
                size={20}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/40"
              />
              <input
                type="text"
                placeholder="Search resources..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent backdrop-blur-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Resources */}
      {featuredResources.length > 0 && (
        <section className="py-12 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-8 flex items-center gap-3">
              <span className="w-2 h-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full"></span>
              Featured Resources
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
              {featuredResources.slice(0, 2).map((resource) => (
                <div
                  key={resource.id}
                  className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl overflow-hidden hover:bg-white/15 transition-all duration-300"
                >
                  <div className="aspect-video overflow-hidden">
                    <img
                      src={resource.image}
                      alt={resource.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-3 py-1 rounded-full text-sm font-semibold">
                        {resource.type}
                      </span>
                      <div className="flex items-center text-white/60 text-sm gap-1">
                        <Clock size={14} />
                        {resource.readTime}
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">
                      {resource.title}
                    </h3>
                    <p className="text-white/70 mb-4 line-clamp-2">
                      {resource.description}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {resource.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-white/10 text-white/80 text-xs rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => handleDownload(resource)}
                      className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 flex items-center justify-center gap-2"
                    >
                      <Download size={16} />
                      Download Free
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Category Filter */}
      <section className="py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4 mb-8">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 text-sm ${
                    selectedCategory === category.id
                      ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-lg"
                      : "backdrop-blur-xl bg-white/10 border border-white/20 text-white/80 hover:bg-white/20"
                  }`}
                >
                  <Icon size={16} />
                  <span>{category.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* All Resources Grid */}
      <section className="py-8 px-4 sm:px-6 pb-20">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-8 flex items-center gap-3">
            <span className="w-2 h-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full"></span>
            All Resources
            <span className="ml-1 text-white/40 text-lg">
              ({filteredResources.length})
            </span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((resource) => (
              <div
                key={resource.id}
                className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl overflow-hidden hover:bg-white/15 transition-all duration-300 flex flex-col"
              >
                <div className="aspect-video overflow-hidden">
                  <img
                    src={resource.image}
                    alt={resource.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-3">
                    <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-3 py-1 rounded-full text-xs font-semibold">
                      {resource.type}
                    </span>
                    <div className="flex items-center text-white/60 text-xs gap-1">
                      <Clock size={12} />
                      {resource.readTime}
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-white mb-2 leading-tight">
                    {resource.title}
                  </h3>
                  <p className="text-white/70 mb-4 line-clamp-3 text-sm flex-1">
                    {resource.description}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {resource.tags.slice(0, 2).map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-white/10 text-white/80 text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                    {resource.tags.length > 2 && (
                      <span className="px-2 py-1 bg-white/10 text-white/80 text-xs rounded-full">
                        +{resource.tags.length - 2}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => handleDownload(resource)}
                    className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-2.5 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 flex items-center justify-center gap-2 text-sm mt-auto"
                  >
                    <Download size={14} />
                    Download Free
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredResources.length === 0 && (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto mb-4 bg-white/10 rounded-full flex items-center justify-center">
                <Search size={32} className="text-white/40" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                No resources found
              </h3>
              <p className="text-white/60">
                Try adjusting your search or filter criteria
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
