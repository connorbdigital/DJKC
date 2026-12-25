// @ts-nocheck
"use client";
import { useState } from "react";
import {
  ShoppingCart,
  Calendar,
  MessageCircle,
  Phone,
  Package,
  Sparkles,
  X,
  Plus,
  Gift,
} from "lucide-react";

export default function FloatingActionButtons({ onOpenAssessment }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const handleBundleBuilder = () => {
    if (window.openBundleBuilder) {
      window.openBundleBuilder();
    }
    setIsExpanded(false);
  };

  const handleFreeAssessment = () => {
    if (window.openFreeAssessment) {
      window.openFreeAssessment();
    }
    setIsExpanded(false);
  };

  const actions = [
    {
      icon: Gift,
      label: "Free Assessment",
      onClick: handleFreeAssessment,
      color: "from-green-500 to-emerald-600",
      href: null,
    },
    {
      icon: Package,
      label: "Bundle Builder",
      onClick: handleBundleBuilder,
      color: "from-[#9333EA] to-[#4F46E5]",
      href: null,
    },
    {
      icon: Calendar,
      label: "Book Consultation",
      onClick: () => setIsExpanded(false),
      color: "from-[#06B6D4] to-[#8B5CF6]",
      href: "/book-consultation",
    },
    {
      icon: MessageCircle,
      label: "WhatsApp Us",
      onClick: () => setIsExpanded(false),
      color: "from-[#25D366] to-[#20BA5A]",
      href: "https://wa.me/447842630368?text=Hi,%20I'm%20interested%20in%20your%20services",
    },
    {
      icon: Phone,
      label: "Call Now",
      onClick: () => setIsExpanded(false),
      color: "from-[#F59E0B] to-[#EF4444]",
      href: "tel:+447842630368",
    },
  ];

  return (
    <>
      {/* Desktop Floating Actions - Bottom Right */}
      <div className="hidden sm:block fixed bottom-6 right-6 z-40">
        {/* Action Buttons */}
        <div
          className={`mb-4 space-y-3 transition-all duration-500 ${
            isExpanded
              ? "opacity-100 transform translate-y-0"
              : "opacity-0 transform translate-y-8 pointer-events-none"
          }`}
        >
          {actions.map((action, index) => (
            <div
              key={action.label}
              className={`transform transition-all duration-500 delay-${
                index * 100
              } ${
                isExpanded
                  ? "translate-x-0 opacity-100"
                  : "translate-x-12 opacity-0"
              }`}
            >
              {action.href ? (
                <a
                  href={action.href}
                  target={action.href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    action.href.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  onClick={action.onClick}
                  className={`group flex items-center space-x-3 bg-linear-to-r ${action.color} text-white px-4 py-3 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 whitespace-nowrap`}
                >
                  <action.icon size={20} className="shrink-0" />
                  <span className="font-semibold text-sm">{action.label}</span>
                </a>
              ) : (
                <button
                  onClick={action.onClick}
                  className={`group flex items-center space-x-3 bg-linear-to-r ${action.color} text-white px-4 py-3 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 whitespace-nowrap`}
                >
                  <action.icon size={20} className="shrink-0" />
                  <span className="font-semibold text-sm">{action.label}</span>
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Main Toggle Button */}
        <button
          onClick={toggleExpanded}
          className={`w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-2xl shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 flex items-center justify-center group relative overflow-hidden ${
            isExpanded ? "rotate-45" : ""
          }`}
        >
          <div className="absolute inset-0 bg-linear-to-r from-white/10 to-white/5 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>

          {isExpanded ? (
            <X
              size={28}
              className="relative z-10 transition-transform duration-300"
            />
          ) : (
            <Plus
              size={28}
              className="relative z-10 transition-transform duration-300"
            />
          )}

          {!isExpanded && (
            <div className="absolute inset-0 rounded-2xl bg-[#9333EA] animate-ping opacity-20"></div>
          )}
        </button>

        <div className="absolute -top-2 -left-2 pointer-events-none">
          <Sparkles
            size={16}
            className="text-[#9333EA] animate-pulse opacity-60"
          />
        </div>
        <div className="absolute -bottom-2 -right-2 pointer-events-none">
          <Sparkles
            size={14}
            className="text-[#4F46E5] animate-pulse opacity-40 delay-1000"
          />
        </div>
      </div>

      {/* Mobile Quick Action Bar - Consolidated with 5 buttons */}
      {/* Fixed height, solid background, no backdrop-filter and no scale
          transforms — the blur+transform combination causes scroll jank and
          shape-shifting on macOS Safari/Chrome. */}
      <div
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 shadow-2xl"
        style={{
          background: "linear-gradient(90deg, #050510, #050510, #050510)",
          transform: "translateZ(0)",
          WebkitTransform: "translateZ(0)",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        <div className="grid grid-cols-5 gap-0.5 p-1.5">
          <button
            onClick={handleFreeAssessment}
            className="flex flex-col items-center justify-center py-2.5 px-1 rounded-lg border border-green-500/30 active:opacity-70 transition-opacity"
            style={{ backgroundColor: "rgba(34,197,94,0.12)" }}
          >
            <Gift size={18} className="text-green-400 mb-0.5" />
            <span className="text-white text-[10px] font-semibold leading-tight text-center">
              Free
            </span>
          </button>

          <button
            onClick={handleBundleBuilder}
            className="flex flex-col items-center justify-center py-2.5 px-1 rounded-lg border border-[#9333EA]/30 active:opacity-70 transition-opacity"
            style={{ backgroundColor: "rgba(147,51,234,0.12)" }}
          >
            <Package size={18} className="text-[#9333EA] mb-0.5" />
            <span className="text-white text-[10px] font-semibold leading-tight text-center">
              Build
            </span>
          </button>

          <a
            href="/book-consultation"
            className="flex flex-col items-center justify-center py-2.5 px-1 rounded-lg border border-[#06B6D4]/30 active:opacity-70 transition-opacity"
            style={{ backgroundColor: "rgba(6,182,212,0.12)" }}
          >
            <Calendar size={18} className="text-[#06B6D4] mb-0.5" />
            <span className="text-white text-[10px] font-semibold leading-tight text-center">
              Book
            </span>
          </a>

          <a
            href="https://wa.me/447842630368?text=Hi,%20I'm%20interested%20in%20your%20services"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center py-2.5 px-1 rounded-lg border border-[#25D366]/30 active:opacity-70 transition-opacity"
            style={{ backgroundColor: "rgba(37,211,102,0.12)" }}
          >
            <MessageCircle size={18} className="text-[#25D366] mb-0.5" />
            <span className="text-white text-[10px] font-semibold leading-tight text-center">
              Chat
            </span>
          </a>

          <a
            href="tel:+447842630368"
            className="flex flex-col items-center justify-center py-2.5 px-1 rounded-lg border border-[#F59E0B]/30 active:opacity-70 transition-opacity"
            style={{ backgroundColor: "rgba(245,158,11,0.12)" }}
          >
            <Phone size={18} className="text-[#F59E0B] mb-0.5" />
            <span className="text-white text-[10px] font-semibold leading-tight text-center">
              Call
            </span>
          </a>
        </div>
      </div>

      {/* Add safe area for mobile devices */}
      <style jsx global>{`
        .pb-safe {
          padding-bottom: env(safe-area-inset-bottom);
        }
      `}</style>
    </>
  );
}
