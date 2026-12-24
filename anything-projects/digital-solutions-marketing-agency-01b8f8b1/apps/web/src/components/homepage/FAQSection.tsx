// @ts-nocheck
"use client";
import { useState } from "react";
import { ChevronDown, HelpCircle, Phone, Mail } from "lucide-react";

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      question: "How much does a custom website cost?",
      answer:
        "Our website packages start from £795 for a professional starter site. The final cost depends on your specific requirements, features, and complexity. We offer transparent pricing and will provide a detailed fixed-price quote after our free consultation.",
    },
    {
      question: "How long does it take to complete a project?",
      answer:
        "Timeline varies by project type: Simple websites take 2-3 weeks, custom web applications 4-8 weeks, and mobile apps 6-14 weeks. We provide detailed timelines during consultation and keep you updated throughout. Rush delivery is available for urgent projects.",
    },
    {
      question: "Do you offer ongoing support after launch?",
      answer:
        "Yes! We offer comprehensive support packages including hosting, maintenance, updates, and technical support. All projects include 30 days of free support after launch. We also offer monthly retainer packages starting from £297/month for ongoing updates and optimization.",
    },
    {
      question: "Can you help with SEO and digital marketing?",
      answer:
        "Absolutely! We offer full-service SEO and digital marketing starting from £997/month. This includes keyword research, on-page optimization, content creation, link building, and monthly performance reports. Our clients see an average 280% increase in organic traffic within 6 months.",
    },
    {
      question: "What industries do you specialize in?",
      answer:
        "We work with businesses across 20+ industries including e-commerce, healthcare, real estate, finance, hospitality, and professional services. Our 7+ years of experience means we understand diverse business needs and can adapt our solutions to any industry.",
    },
    {
      question: "Do I need to provide content and images?",
      answer:
        "We can work with your existing content or create everything from scratch. Our services include professional copywriting, stock image selection, and custom graphic design. We make the process easy - you just need to share your vision and we handle the rest.",
    },
    {
      question: "Can you integrate with our existing systems?",
      answer:
        "Yes! We specialize in integrations with CRMs (Salesforce, HubSpot), payment gateways (Stripe, PayPal), marketing tools (Mailchimp, ActiveCampaign), and custom APIs. We ensure seamless data flow between all your business systems.",
    },
    {
      question: "What makes SiteBuildUp different from other agencies?",
      answer:
        "Fixed prices published on the site — no 'contact us for pricing'. A written late-delivery guarantee (10% of the fee back per week, up to 50%). Fair cancellation: pay only for completed work. And you always talk to the person actually building your project, not an account manager.",
    },
    {
      question: "Do you work with startups or only established businesses?",
      answer:
        "We work with both! We offer special startup packages with flexible payment plans. Many of our startup clients have gone on to secure significant funding and scale successfully. We understand the unique challenges of startups and provide solutions that grow with you.",
    },
    {
      question: "What happens if I'm not satisfied with the work?",
      answer:
        "Client satisfaction is our priority. We offer unlimited revisions during development and won't consider a project complete until you're 100% happy. We also provide a 30-day money-back guarantee if we don't meet the agreed deliverables. Your success is our success.",
    },
  ];

  return (
    <section className="relative py-16 sm:py-24 px-4 sm:px-6 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-linear-to-b from-[#0F0F23] via-[#1a1a2e] to-[#0F0F23]">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJtIDYwIDAgTCAwIDAgMCA2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTMzM0VBIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-[#4F46E5]/10 border border-[#4F46E5]/30 rounded-full px-4 py-2 mb-4">
            <HelpCircle className="w-4 h-4 text-[#4F46E5]" />
            <span className="text-[#4F46E5] font-semibold text-sm">
              Got Questions?
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Frequently Asked{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
              Questions
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/70">
            Everything you need to know about our services
          </p>
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-4 mb-12">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-linear-to-br from-[#1a1a3e] to-[#262654] border border-white/10 rounded-2xl overflow-hidden hover:border-[#9333EA]/50 transition-all duration-300"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
                className="w-full text-left p-6 sm:p-8 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors"
              >
                <span className="text-lg sm:text-xl font-bold text-white pr-4">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-6 h-6 text-[#9333EA] shrink-0 transition-transform duration-300 ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openIndex === index && (
                <div className="px-6 sm:px-8 pb-6 sm:pb-8 border-t border-white/10">
                  <p className="text-white/80 leading-relaxed mt-4">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Still Have Questions CTA */}
        <div className="bg-linear-to-r from-[#9333EA]/20 to-[#06B6D4]/20 border border-[#9333EA]/30 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold text-white mb-4">
            Still Have Questions?
          </h3>
          <p className="text-white/70 mb-6">
            Our team is here to help. Get in touch for a free consultation and
            personalized answers.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/book-consultation"
              className="inline-flex items-center justify-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:scale-105 transition-transform"
            >
              <Phone className="w-5 h-5" />
              Book Free Consultation
            </a>
            <a
              href="mailto:hello@sitebuildup.co.uk"
              className="inline-flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white px-8 py-4 rounded-xl font-bold hover:bg-white/20 transition-colors"
            >
              <Mail className="w-5 h-5" />
              Email Us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
