// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { MessageCircle, Sparkles, Zap, X, ArrowRight } from "lucide-react";
import AIChatbot from "./AIChatbot";

export default function FloatingAIButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [showIntroModal, setShowIntroModal] = useState(false);

  useEffect(() => {
    // Show button after a delay
    const timer = setTimeout(() => setIsVisible(true), 2000);

    // Check if user has interacted
    const hasInteractedBefore = localStorage.getItem("ai-chat-interacted");
    setHasInteracted(!!hasInteractedBefore);

    return () => clearTimeout(timer);
  }, []);

  const handleToggle = () => {
    if (!hasInteracted) {
      // Show intro modal for first-time users
      setShowIntroModal(true);
    } else {
      // Direct to chat for returning users
      setIsOpen(!isOpen);
    }
  };

  const handleStartChat = () => {
    setShowIntroModal(false);
    setIsOpen(true);
    if (!hasInteracted) {
      localStorage.setItem("ai-chat-interacted", "true");
      setHasInteracted(true);
    }
  };

  const closeIntroModal = () => {
    setShowIntroModal(false);
    localStorage.setItem("ai-chat-interacted", "true");
    setHasInteracted(true);
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Intro Modal */}
      {showIntroModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[60] flex items-center justify-center p-4">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl max-w-md w-full p-6 relative">
            {/* Close button */}
            <button
              onClick={closeIntroModal}
              className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X size={20} className="text-white/70" />
            </button>

            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl flex items-center justify-center mx-auto mb-4 relative">
                <MessageCircle size={32} className="text-white" />
                <div className="absolute -top-1 -right-1">
                  <Sparkles
                    size={12}
                    className="text-yellow-300 animate-pulse"
                  />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Meet Your AI Assistant
              </h3>
              <p className="text-white/80 text-sm leading-relaxed">
                I'm here to help you with questions about our services, pricing,
                and technical expertise. Let's chat!
              </p>
            </div>

            {/* Features */}
            <div className="space-y-3 mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-lg flex items-center justify-center">
                  <Sparkles size={16} className="text-white" />
                </div>
                <span className="text-white/90 text-sm">
                  Get instant answers about our services
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-lg flex items-center justify-center">
                  <Zap size={16} className="text-white" />
                </div>
                <span className="text-white/90 text-sm">
                  Pricing guidance and recommendations
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-lg flex items-center justify-center">
                  <MessageCircle size={16} className="text-white" />
                </div>
                <span className="text-white/90 text-sm">
                  Technical support and project planning
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col gap-3">
              <button
                onClick={handleStartChat}
                className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 px-6 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <span>Start Chatting</span>
                <ArrowRight size={16} />
              </button>
              <button
                onClick={closeIntroModal}
                className="w-full bg-white/10 border border-white/20 text-white py-2 px-6 rounded-xl hover:bg-white/20 transition-all duration-300 text-sm"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <div
        className={`fixed bottom-6 left-6 z-[9999] transition-all duration-300 ${isOpen ? "opacity-0 pointer-events-none" : "opacity-100"}`}
      >
        <div className="relative">
          {/* Enhanced Pulse Animation */}
          {!hasInteracted && (
            <>
              <div className="absolute inset-0 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full animate-ping opacity-30"></div>
              <div className="absolute inset-0 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full animate-pulse opacity-20 scale-110"></div>
            </>
          )}

          {/* Notification Badge */}
          {!hasInteracted && (
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center animate-bounce z-10">
              <span className="text-white text-xs font-bold">!</span>
            </div>
          )}

          {/* Main Button */}
          <button
            onClick={handleToggle}
            className="group relative w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full shadow-2xl hover:shadow-purple-500/40 transition-all duration-300 hover:scale-110 flex items-center justify-center backdrop-blur-xl border border-white/10"
          >
            <div className="relative">
              <MessageCircle
                size={24}
                className="text-white transition-transform duration-300 group-hover:scale-110"
              />

              {/* AI Sparkle Effect */}
              <div className="absolute -top-1 -right-1">
                <Sparkles size={12} className="text-yellow-300 animate-pulse" />
              </div>
            </div>

            {/* Enhanced Hover Tooltip - Position for left side */}
            <div className="absolute left-full ml-4 px-4 py-3 bg-black/90 backdrop-blur-md text-white text-sm rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap pointer-events-none shadow-2xl border border-white/10 transform -translate-x-2 group-hover:translate-x-0">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-purple-400" />
                <span>Chat with our AI Assistant</span>
              </div>
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-black/90"></div>
            </div>
          </button>

          {/* Quick Actions */}
          <div className="absolute bottom-full mb-4 left-0 space-y-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0">
            <button className="w-12 h-12 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/20 hover:scale-105 transition-all duration-200 group/action shadow-lg">
              <Zap size={16} />
              <div className="absolute left-full ml-3 px-3 py-2 bg-black/90 backdrop-blur-md text-white text-xs rounded-lg opacity-0 group-hover/action:opacity-100 transition-opacity whitespace-nowrap border border-white/10">
                AI Tools
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Welcome Message - Position for left side */}
      {!hasInteracted && isVisible && (
        <div className="fixed bottom-24 left-6 max-w-xs bg-linear-to-br from-[#9333EA]/20 to-[#4F46E5]/20 backdrop-blur-xl border border-[#9333EA]/40 rounded-2xl p-4 z-[9998] animate-fade-in shadow-2xl">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center shrink-0 shadow-lg relative">
              <MessageCircle size={18} className="text-white" />
              <div className="absolute -top-1 -right-1">
                <Sparkles size={8} className="text-yellow-300 animate-pulse" />
              </div>
            </div>
            <div className="flex-1 pr-6">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-white text-sm font-semibold">
                  Pro Web Services AI
                </p>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              </div>
              <p className="text-white/90 text-sm leading-relaxed mb-2">
                Hey there! 👋 I can help you with web development, mobile apps,
                AI automation, pricing, and more. What can I build for you
                today?
              </p>
              <button
                onClick={handleToggle}
                className="mt-2 px-4 py-2 text-sm bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-lg font-medium transition-all hover:from-[#7C3AED] hover:to-[#3730A3] inline-flex items-center gap-2 group shadow-lg"
              >
                <Sparkles size={14} />
                Let's Chat
                <span className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </button>
            </div>
          </div>

          {/* Enhanced Close button - MUCH MORE VISIBLE */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              localStorage.setItem("ai-chat-interacted", "true");
              setHasInteracted(true);
              setIsVisible(false);
            }}
            className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] flex items-center justify-center text-white hover:from-[#7C3AED] hover:to-[#3730A3] transition-all shadow-lg hover:scale-110 z-10 border-2 border-white/20"
            aria-label="Close welcome message"
          >
            <X size={16} strokeWidth={3} />
          </button>

          {/* Pointer arrow - Position for left side */}
          <div className="absolute bottom-4 left-8 w-3 h-3 bg-linear-to-br from-[#9333EA]/20 to-[#4F46E5]/20 border-l border-b border-[#9333EA]/40 transform rotate-45 translate-y-2"></div>
        </div>
      )}

      {/* AI Chatbot */}
      <AIChatbot isOpen={isOpen} onToggle={setIsOpen} />

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
      `}</style>
    </>
  );
}
