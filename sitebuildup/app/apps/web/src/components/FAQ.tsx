// @ts-nocheck
"use client";
import { useState } from "react";
import { Plus, Minus } from "lucide-react";

export default function FAQ() {
  const [openItems, setOpenItems] = useState(new Set([0])); // First item open by default

  const faqs = [
    {
      question: "What services does Digital Solutions offer?",
      answer: "We offer comprehensive digital solutions including website development, digital marketing, brand design, mobile applications, AI & machine learning solutions, e-commerce development, and strategic consulting. Our services span across four main categories: Digital Agency Services, Software Products, Consulting Services, and E-commerce Platform solutions."
    },
    {
      question: "What are typical project timelines?",
      answer: "Project timelines vary based on scope and complexity. Simple website projects typically take 4-6 weeks, while complex applications can take 3-6 months. Custom software development ranges from 6-12 months. We provide detailed project timelines during our initial consultation phase, including key milestones and deliverables."
    },
    {
      question: "Do you provide ongoing support after project completion?",
      answer: "Yes, we offer comprehensive ongoing support through our subscription plans. This includes regular updates, security patches, performance monitoring, technical support, and access to our team for any questions or issues. Our support plans range from basic email support to 24/7 premium support with dedicated account managers."
    },
    {
      question: "How is your pricing structure organized?",
      answer: "Our pricing is organized into three main tiers: Starter ($999/month) for small businesses, Professional ($2,499/month) for growing companies, and Enterprise ($4,999/month) for large organizations. Each tier includes different service levels and support options. We also offer custom project-based pricing for specific requirements."
    },
    {
      question: "What does digital strategy consulting include?",
      answer: "Our digital strategy consulting includes comprehensive business analysis, competitive research, technology roadmap planning, digital transformation strategy, customer journey mapping, conversion optimization strategies, and implementation guidance. We work closely with your team to develop a customized digital strategy that aligns with your business goals and market position."
    }
  ];

  const toggleItem = (index) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(index)) {
      newOpenItems.delete(index);
    } else {
      newOpenItems.add(index);
    }
    setOpenItems(newOpenItems);
  };

  return (
    <section id="faq" className="py-20 px-6 relative">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-6xl font-bold text-white mb-6">
            Frequently Asked{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Questions
            </span>
          </h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            Get answers to common questions about our services, processes, and partnerships
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openItems.has(index);
            return (
              <div
                key={index}
                className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl overflow-hidden transition-all duration-300"
              >
                {/* Question Header */}
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full flex items-center justify-between p-6 text-left hover:bg-white/5 transition-colors duration-200"
                >
                  <h3 className="text-lg font-semibold text-white pr-4">
                    {faq.question}
                  </h3>
                  <div className="shrink-0 w-8 h-8 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center">
                    {isOpen ? (
                      <Minus size={16} className="text-white" />
                    ) : (
                      <Plus size={16} className="text-white" />
                    )}
                  </div>
                </button>

                {/* Answer Content */}
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="px-6 pb-6">
                    <div className="w-full h-px bg-white/10 mb-4"></div>
                    <p className="text-white/80 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Contact CTA */}
        <div className="text-center mt-16">
          <p className="text-white/60 mb-6">
            Still have questions? We're here to help.
          </p>
          <button className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105">
            Contact Our Team
          </button>
        </div>
      </div>
    </section>
  );
}