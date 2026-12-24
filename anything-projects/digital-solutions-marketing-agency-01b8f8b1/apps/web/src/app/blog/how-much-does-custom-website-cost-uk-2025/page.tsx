// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { Clock, Calendar, PoundSterling, TrendingUp } from "lucide-react";

export default function BlogPost() {
  const priceRanges = [
    {
      type: "Basic Website",
      price: "£995 - £2,995",
      timeline: "2-3 weeks",
      features: [
        "5-10 pages",
        "Mobile responsive design",
        "Contact form",
        "Basic SEO setup",
        "CMS integration",
        "SSL certificate",
      ],
      bestFor: "Small businesses, startups, personal brands",
    },
    {
      type: "Business Website",
      price: "£3,000 - £7,500",
      timeline: "4-8 weeks",
      features: [
        "10-30 pages",
        "Custom design",
        "Advanced functionality",
        "Blog integration",
        "SEO optimization",
        "Analytics setup",
        "Social media integration",
      ],
      bestFor: "Growing businesses, professional services, B2B companies",
    },
    {
      type: "E-commerce Site",
      price: "£5,000 - £15,000+",
      timeline: "8-12 weeks",
      features: [
        "Product catalog",
        "Shopping cart",
        "Payment processing",
        "Inventory management",
        "Customer accounts",
        "Order tracking",
        "Product reviews",
      ],
      bestFor: "Online retailers, physical stores going digital",
    },
    {
      type: "Custom Web Application",
      price: "£10,000 - £100,000+",
      timeline: "3-12 months",
      features: [
        "Complex functionality",
        "User authentication",
        "Database integration",
        "API integrations",
        "Custom features",
        "Advanced security",
        "Scalable architecture",
      ],
      bestFor: "SaaS products, enterprise solutions, unique business needs",
    },
  ];

  const hiddenCosts = [
    { item: "Domain name", cost: "£10-50/year" },
    { item: "Web hosting", cost: "£50-500/year" },
    { item: "SSL certificate", cost: "Often free (Let's Encrypt)" },
    { item: "Maintenance & updates", cost: "£50-500/month" },
    { item: "Content creation", cost: "£500-5,000" },
    { item: "Photography/imagery", cost: "£200-2,000" },
    { item: "Ongoing SEO", cost: "£300-2,000/month" },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="how-much-does-custom-website-cost-uk-2025"
        title="How Much Does a Custom Website Cost in the UK? (2025 Pricing Guide)"
        description="Transparent pricing breakdown for custom websites in 2025. Real numbers, no surprises."
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>December 3, 2025</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>9 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            How Much Does a Custom Website Cost in the UK? (2025 Pricing Guide)
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            Transparent pricing breakdown for custom websites in 2025. Real
            numbers, no surprises.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">Quick Answer</h2>
          <div className="flex items-baseline gap-3">
            <PoundSterling className="text-[#9333EA]" size={48} />
            <div>
              <p className="text-4xl font-bold text-white mb-2">
                £995 - £100,000+
              </p>
              <p className="text-white/70 text-lg">
                Most UK businesses spend £3,000-£10,000 for a professional
                website
              </p>
            </div>
          </div>
        </div>

        <div className="prose prose-invert max-w-none">
          <h2 className="text-3xl font-bold text-white mb-6">
            Website Cost Breakdown by Type
          </h2>

          <div className="space-y-6 mb-12">
            {priceRanges.map((range, index) => (
              <div
                key={index}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {range.type}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-white/60">
                      <span>⏱️ {range.timeline}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-[#9333EA]">
                      {range.price}
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-4">
                  <div>
                    <h4 className="text-white font-semibold mb-3">Includes:</h4>
                    <ul className="space-y-2">
                      {range.features.map((feature, i) => (
                        <li
                          key={i}
                          className="text-white/70 text-sm flex items-start gap-2"
                        >
                          <span className="text-green-400 mt-1">✓</span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-3">Best for:</h4>
                    <p className="text-white/70">{range.bestFor}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 mb-12">
            <h2 className="text-3xl font-bold text-white mb-6">
              What Affects Website Cost?
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Design Complexity
                </h3>
                <p className="text-white/70">
                  Template-based design (£995-2,000) vs. fully custom design
                  (£3,000-10,000+). Custom animations, interactions, and unique
                  layouts increase cost.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Number of Pages
                </h3>
                <p className="text-white/70">
                  Each page requires design, content, and development. 5 pages
                  vs. 50 pages significantly impacts price.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Features & Functionality
                </h3>
                <p className="text-white/70">
                  Contact forms are standard. User logins, payment processing,
                  booking systems, and integrations add complexity and cost.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Content Creation
                </h3>
                <p className="text-white/70">
                  Professional copywriting (£500-3,000), photography
                  (£200-2,000), and video production (£1,000-10,000+) if needed.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  SEO Requirements
                </h3>
                <p className="text-white/70">
                  Basic SEO setup (included in most projects) vs. comprehensive
                  SEO strategy (£1,000-5,000+ additional).
                </p>
              </div>
            </div>
          </div>

          <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-2xl p-8 mb-12">
            <h2 className="text-3xl font-bold text-white mb-6">
              Hidden Costs to Consider
            </h2>
            <div className="space-y-3">
              {hiddenCosts.map((item, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center bg-white/5 rounded-xl p-4"
                >
                  <span className="text-white font-medium">{item.item}</span>
                  <span className="text-yellow-400 font-semibold">
                    {item.cost}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-white/70 mt-6 text-sm">
              💡 Many agencies bundle hosting and maintenance into monthly
              packages (£100-500/month)
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 mb-12">
            <h2 className="text-3xl font-bold text-white mb-6">
              DIY vs. Professional: What's the Real Cost?
            </h2>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">
                  DIY Website Builders
                </h3>
                <p className="text-2xl font-bold text-blue-400 mb-3">
                  £10-50/month
                </p>
                <p className="text-white/70 text-sm mb-4">
                  Wix, Squarespace, WordPress.com
                </p>
                <div className="space-y-2">
                  <p className="text-white/60 text-sm">✓ Low initial cost</p>
                  <p className="text-white/60 text-sm">
                    ✗ Limited customization
                  </p>
                  <p className="text-white/60 text-sm">
                    ✗ Template-based design
                  </p>
                  <p className="text-white/60 text-sm">
                    ✗ Your time investment (40-100 hours)
                  </p>
                  <p className="text-white/60 text-sm">
                    ✗ Often looks "template-y"
                  </p>
                </div>
              </div>

              <div className="bg-[#9333EA]/10 border border-[#9333EA]/20 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">
                  Professional Development
                </h3>
                <p className="text-2xl font-bold text-[#9333EA] mb-3">
                  £3,000-10,000
                </p>
                <p className="text-white/70 text-sm mb-4">
                  Custom-built by experts
                </p>
                <div className="space-y-2">
                  <p className="text-white/60 text-sm">
                    ✓ Unique, professional design
                  </p>
                  <p className="text-white/60 text-sm">
                    ✓ Optimized for conversions
                  </p>
                  <p className="text-white/60 text-sm">
                    ✓ Better SEO performance
                  </p>
                  <p className="text-white/60 text-sm">✓ Ongoing support</p>
                  <p className="text-white/60 text-sm">✓ Scalable & flexible</p>
                </div>
              </div>
            </div>

            <p className="text-white/80 text-lg leading-relaxed">
              <strong>Bottom line:</strong> DIY saves money upfront but costs
              you in time, quality, and often results. A professional site
              typically pays for itself through better conversion rates and SEO
              performance.
            </p>
          </div>

          <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl p-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Get an Accurate Quote for Your Project
            </h2>
            <p className="text-white/90 text-lg mb-6">
              Every project is unique. Book a free consultation to discuss your
              needs and get a detailed, no-obligation quote.
            </p>
            <a
              href="/book-consultation"
              className="inline-block bg-white text-[#9333EA] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
            >
              Get Free Quote
            </a>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
