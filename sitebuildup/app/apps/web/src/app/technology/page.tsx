// @ts-nocheck
"use client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  Code,
  Smartphone,
  Bot,
  ShoppingCart,
  Shield,
  Zap,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

const STACKS = [
  {
    category: "Frontend / Web",
    color: "from-[#4F46E5] to-[#06B6D4]",
    icon: Code,
    tools: [
      {
        name: "React",
        desc: "Component-based UI for blazing-fast web apps",
        why: "Industry standard, huge ecosystem",
      },
      {
        name: "Next.js",
        desc: "Server-side rendering for maximum SEO performance",
        why: "Best SEO + performance combo",
      },
      {
        name: "TypeScript",
        desc: "Type-safe code = fewer bugs, faster delivery",
        why: "Catches errors before they reach you",
      },
      {
        name: "Tailwind CSS",
        desc: "Utility-first styling for pixel-perfect designs",
        why: "Rapid UI development",
      },
      {
        name: "Framer Motion",
        desc: "Smooth, professional animations",
        why: "Elevates user experience",
      },
    ],
  },
  {
    category: "Mobile Apps",
    color: "from-[#9333EA] to-[#4F46E5]",
    icon: Smartphone,
    tools: [
      {
        name: "React Native",
        desc: "One codebase for iOS & Android",
        why: "50% faster delivery vs native",
      },
      {
        name: "Expo",
        desc: "Managed workflow for rapid app development",
        why: "OTA updates, no App Store delays",
      },
      {
        name: "Expo Router",
        desc: "File-based routing for mobile apps",
        why: "Consistent navigation patterns",
      },
      {
        name: "Reanimated",
        desc: "Native-performance animations on mobile",
        why: "Silky smooth user interactions",
      },
    ],
  },
  {
    category: "Backend / API",
    color: "from-[#06B6D4] to-[#9333EA]",
    icon: Zap,
    tools: [
      {
        name: "Node.js",
        desc: "High-performance server-side JavaScript",
        why: "Same language front & back",
      },
      {
        name: "PostgreSQL",
        desc: "Rock-solid relational database",
        why: "ACID compliance, JSON support",
      },
      {
        name: "Neon DB",
        desc: "Serverless Postgres at scale",
        why: "Auto-scaling, zero downtime",
      },
      {
        name: "REST APIs",
        desc: "Standard HTTP APIs for all integrations",
        why: "Universal compatibility",
      },
      {
        name: "Webhooks",
        desc: "Real-time event-driven integrations",
        why: "Instant data sync",
      },
    ],
  },
  {
    category: "AI & Automation",
    color: "from-[#10B981] to-[#06B6D4]",
    icon: Bot,
    tools: [
      {
        name: "OpenAI GPT-4",
        desc: "Most capable AI for complex reasoning",
        why: "Best in class for business AI",
      },
      {
        name: "Claude (Anthropic)",
        desc: "Long-context AI for document processing",
        why: "Superior for content tasks",
      },
      {
        name: "LangChain",
        desc: "AI pipeline orchestration",
        why: "Chain AI actions intelligently",
      },
      {
        name: "Zapier / Make",
        desc: "No-code workflow automation",
        why: "Rapid automation without code",
      },
      {
        name: "Resend",
        desc: "Transactional email delivery",
        why: "99.9% deliverability",
      },
    ],
  },
  {
    category: "Payments & Commerce",
    color: "from-[#F59E0B] to-[#EF4444]",
    icon: ShoppingCart,
    tools: [
      {
        name: "Stripe",
        desc: "World-class payment processing",
        why: "Lowest fees, best fraud protection",
      },
      {
        name: "Stripe Subscriptions",
        desc: "Recurring billing & memberships",
        why: "SaaS & subscription models",
      },
      {
        name: "Apple Pay / Google Pay",
        desc: "One-tap mobile payments",
        why: "Increases conversion 30%+",
      },
      {
        name: "PayPal",
        desc: "Alternative payment gateway",
        why: "Used by hundreds of millions of buyers",
      },
    ],
  },
  {
    category: "Security & Hosting",
    color: "from-[#8B5CF6] to-[#EC4899]",
    icon: Shield,
    tools: [
      {
        name: "Vercel",
        desc: "Global edge network hosting",
        why: "<100ms response times worldwide",
      },
      {
        name: "Cloudflare",
        desc: "DDoS protection & CDN",
        why: "Enterprise security at any size",
      },
      {
        name: "Uploadcare",
        desc: "File & image CDN",
        why: "Automatic optimization & delivery",
      },
      {
        name: "SSL/TLS",
        desc: "End-to-end encryption",
        why: "Required by Google, trusted by users",
      },
      {
        name: "Auth.js",
        desc: "Secure authentication system",
        why: "OAuth + email, enterprise grade",
      },
    ],
  },
];

const INTEGRATIONS = [
  "Google Analytics 4",
  "Google Search Console",
  "Google Ads",
  "Meta Ads",
  "HubSpot",
  "Salesforce",
  "Mailchimp",
  "ActiveCampaign",
  "Shopify",
  "WooCommerce",
  "Xero",
  "QuickBooks",
  "Slack",
  "Microsoft Teams",
  "WhatsApp Business",
  "Twilio SMS",
  "Calendly",
  "Typeform",
  "Airtable",
  "Notion",
];

export default function TechnologyPage() {
  return (
    <div className="min-h-screen bg-[#050510]">
      <Header />
      <main className="pt-24">
        {/* Hero */}
        <section className="py-20 px-4 text-center relative">
          <div className="absolute inset-0 bg-linear-to-b from-[#4F46E5]/10 to-transparent" />
          <div className="max-w-4xl mx-auto relative">
            <div className="inline-flex items-center gap-2 bg-[#4F46E5]/20 border border-[#4F46E5]/30 rounded-full px-4 py-2 mb-6">
              <Code size={16} className="text-[#6366F1]" />
              <span className="text-white/80 text-sm font-medium">
                Our tech stack
              </span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
              Built with the
              <br />
              <span className="bg-linear-to-r from-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
                best tools available
              </span>
            </h1>
            <p className="text-white/60 text-xl max-w-2xl mx-auto leading-relaxed mb-8">
              We're technology agnostic — we choose the right tool for your
              project, not the one we're most comfortable with.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="/book-consultation"
                className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity"
              >
                Discuss Your Tech Stack
              </a>
              <a
                href="/services"
                className="inline-flex items-center gap-2 bg-white/10 text-white px-6 py-3 rounded-xl font-bold hover:bg-white/15 transition-colors"
              >
                View Services
              </a>
            </div>
          </div>
        </section>

        {/* Why our stack */}
        <section className="py-8 px-4 border-y border-white/5">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Zap,
                title: "Faster delivery",
                desc: "Modern tooling means we ship in weeks, not months",
              },
              {
                icon: Shield,
                title: "Enterprise security",
                desc: "The same tech trusted by Fortune 500 companies",
              },
              {
                icon: CheckCircle,
                title: "Future proof",
                desc: "Standards-based tech that scales with your business",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 p-6 bg-white/5 rounded-2xl"
                >
                  <div className="w-10 h-10 rounded-xl bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center shrink-0">
                    <Icon size={18} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold mb-1">{item.title}</h3>
                    <p className="text-white/50 text-sm">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Stack grid */}
        <section className="py-20 px-4">
          <div className="max-w-6xl mx-auto space-y-16">
            {STACKS.map((stack) => {
              const Icon = stack.icon;
              return (
                <div key={stack.category}>
                  <div className="flex items-center gap-3 mb-8">
                    <div
                      className={`w-10 h-10 rounded-xl bg-linear-to-br ${stack.color} flex items-center justify-center`}
                    >
                      <Icon size={20} className="text-white" />
                    </div>
                    <h2 className="text-2xl font-black text-white">
                      {stack.category}
                    </h2>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {stack.tools.map((tool) => (
                      <div
                        key={tool.name}
                        className="bg-white/5 border border-white/10 rounded-xl p-5 hover:border-white/20 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-white font-bold">{tool.name}</h3>
                          <CheckCircle
                            size={16}
                            className="text-green-400 shrink-0 mt-0.5"
                          />
                        </div>
                        <p className="text-white/60 text-sm mb-2">
                          {tool.desc}
                        </p>
                        <p className="text-xs text-[#9333EA] font-medium">
                          ✓ {tool.why}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Integrations */}
        <section className="py-16 px-4 border-t border-white/10">
          <div className="max-w-5xl mx-auto text-center">
            <h2 className="text-3xl font-black text-white mb-4">
              200+ Integrations Available
            </h2>
            <p className="text-white/60 mb-10">
              We connect your systems to everything you already use.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {INTEGRATIONS.map((tool) => (
                <span
                  key={tool}
                  className="bg-white/5 border border-white/10 text-white/70 px-4 py-2 rounded-full text-sm hover:bg-white/10 transition-colors"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-4">
          <div className="max-w-3xl mx-auto bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-3xl p-12 text-center">
            <h2 className="text-4xl font-black text-white mb-4">
              Need something specific?
            </h2>
            <p className="text-white/60 text-lg mb-8">
              Tell us your requirements and we'll recommend the ideal tech stack
              for your project and budget.
            </p>
            <a
              href="/book-consultation"
              className="inline-flex items-center gap-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity"
            >
              Free Tech Consultation <ArrowRight size={20} />
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
