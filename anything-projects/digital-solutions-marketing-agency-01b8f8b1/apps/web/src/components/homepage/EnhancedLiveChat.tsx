// @ts-nocheck
"use client";
import { useState, useEffect, useRef } from "react";
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  Sparkles,
  Phone,
  Calendar,
} from "lucide-react";

export default function EnhancedLiveChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      type: "bot",
      text: "Hi! 👋 I'm here to help. What brings you to SiteBuildUp today?",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [leadData, setLeadData] = useState({
    budget: null,
    timeline: null,
    service: null,
    qualified: false,
  });
  const messagesEndRef = useRef(null);

  const quickActions = [
    { label: "💼 Get a Quote", value: "quote" },
    { label: "📅 Book Consultation", value: "book" },
    { label: "📱 View Services", value: "services" },
    { label: "💬 Pricing Info", value: "pricing" },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text) => {
    if (!text.trim()) return;

    // Add user message
    const userMessage = {
      type: "user",
      text: text,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setShowQuickActions(false);
    setIsTyping(true);

    // Simulate bot response
    setTimeout(() => {
      let botResponse = getBotResponse(text);
      const botMessage = {
        type: "bot",
        text: botResponse.text,
        actions: botResponse.actions,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const getBotResponse = (input) => {
    const lowerInput = input.toLowerCase();

    // Qualification flow
    if (lowerInput.includes("quote") || lowerInput === "quote") {
      return {
        text: "Great! I can help you get a personalized quote. What type of project are you interested in?\n\n• Website Development\n• Mobile App\n• AI Automation\n• SEO & Marketing\n• E-commerce",
        actions: [],
      };
    }

    // If they mention a service but haven't shared budget
    if (
      !leadData.budget &&
      (lowerInput.includes("website") ||
        lowerInput.includes("app") ||
        lowerInput.includes("ai") ||
        lowerInput.includes("seo") ||
        lowerInput.includes("ecommerce"))
    ) {
      setLeadData((prev) => ({ ...prev, service: input }));
      return {
        text: "Perfect! To give you the most accurate quote, what's your approximate budget for this project?\n\n• Under £2,000\n• £2,000 - £5,000\n• £5,000 - £10,000\n• £10,000 - £20,000\n• Over £20,000\n• Not sure yet",
        actions: [],
      };
    }

    // If they shared budget but not timeline
    if (
      leadData.service &&
      !leadData.timeline &&
      (lowerInput.includes("£") ||
        lowerInput.includes("under") ||
        lowerInput.includes("over") ||
        lowerInput.includes("budget"))
    ) {
      setLeadData((prev) => ({ ...prev, budget: input }));
      return {
        text: "Excellent! When are you looking to get started?\n\n• ASAP (within 2 weeks)\n• Within 1 month\n• 1-3 months\n• 3-6 months\n• Just exploring",
        actions: [],
      };
    }

    // If they shared timeline - now fully qualified
    if (
      leadData.service &&
      leadData.budget &&
      !leadData.qualified &&
      (lowerInput.includes("asap") ||
        lowerInput.includes("week") ||
        lowerInput.includes("month") ||
        lowerInput.includes("exploring"))
    ) {
      setLeadData((prev) => ({ ...prev, timeline: input, qualified: true }));

      // High-value qualified lead
      if (
        (leadData.budget.includes("10,000") ||
          leadData.budget.includes("20,000") ||
          leadData.budget.includes("over")) &&
        (lowerInput.includes("asap") || lowerInput.includes("1 month"))
      ) {
        return {
          text:
            "🎉 Perfect! Based on your needs:\n\n• Service: " +
            leadData.service +
            "\n• Budget: " +
            leadData.budget +
            "\n• Timeline: " +
            input +
            "\n\nYou qualify for our priority consultation! We have a special slot available TODAY. Our senior strategist can discuss your project in detail.\n\n✅ Free strategy session (Worth £500)\n✅ Custom roadmap & timeline\n✅ Transparent pricing\n✅ ROI projections\n\nWould you like to book now?",
          actions: [
            {
              label: "📅 Book Priority Slot",
              link: "/book-consultation?priority=true",
            },
            {
              label: "📱 Call Now - Speak Immediately",
              link: "tel:+447842630368",
            },
          ],
        };
      } else {
        // Standard qualified lead
        return {
          text:
            "Thanks for sharing! Based on your needs:\n\n• Service: " +
            leadData.service +
            "\n• Budget: " +
            leadData.budget +
            "\n• Timeline: " +
            input +
            "\n\nI'd love to connect you with our team for a free consultation. They'll provide:\n\n✅ Custom project plan\n✅ Accurate quote\n✅ Timeline breakdown\n✅ Tech recommendations",
          actions: [
            { label: "📅 Book Free Consultation", link: "/book-consultation" },
            { label: "📱 Call Us Now", link: "tel:+447842630368" },
          ],
        };
      }
    }

    if (lowerInput.includes("book") || lowerInput.includes("consultation")) {
      return {
        text: "Perfect! Our free strategy session includes:\n\n✅ Custom growth plan\n✅ ROI projections\n✅ Technology recommendations\n✅ Transparent pricing\n\nBook your slot now - only 3 spots left this month!",
        actions: [{ label: "📅 Book Now", link: "/book-consultation" }],
      };
    }

    if (lowerInput.includes("service") || lowerInput.includes("what")) {
      return {
        text: "We specialize in:\n\n🌐 Website Design & Development\n📱 Mobile App Development\n🤖 AI Automation & Integration\n📈 SEO & Digital Marketing\n🛒 E-commerce Solutions\n⚡ Business Automation\n\nWhich interests you most?",
        actions: [
          { label: "View All Services", link: "/services" },
          { label: "Book Consultation", link: "/book-consultation" },
        ],
      };
    }

    if (
      lowerInput.includes("pricing") ||
      lowerInput.includes("cost") ||
      lowerInput.includes("price")
    ) {
      return {
        text: "Our pricing is transparent and flexible:\n\n💻 Websites: From £795\n📱 Mobile Apps: From £4,997\n🤖 AI Solutions: From £1,497\n📈 SEO: From £499/month\n\nAll projects include free support for 30 days. We also offer payment plans!\n\nWant a custom quote?",
        actions: [
          { label: "Get Custom Quote", link: "/book-consultation" },
          { label: "View Pricing", link: "/services" },
        ],
      };
    }

    return {
      text: "Thanks for your message! I'd love to help you with that. Would you like to:\n\n📅 Book a free consultation to discuss in detail?\n📱 Speak with our team directly?\n💼 Get a custom quote?",
      actions: [
        { label: "📅 Book Consultation", link: "/book-consultation" },
        { label: "📱 Call Now", link: "tel:+447842630368" },
      ],
    };
  };

  const handleQuickAction = (value) => {
    const actionLabels = {
      quote: "I'd like to get a quote",
      book: "I want to book a consultation",
      services: "Tell me about your services",
      pricing: "What are your prices?",
    };
    handleSendMessage(actionLabels[value]);
  };

  return (
    <>
      {/* Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform duration-300 animate-bounce"
          aria-label="Open chat"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-4 sm:right-6 left-4 sm:left-auto z-50 w-auto sm:w-full sm:max-w-md">
          <div className="bg-linear-to-br from-[#1a1a3e] to-[#262654] border-2 border-[#9333EA] rounded-2xl shadow-2xl overflow-hidden animate-slideUp">
            {/* Header */}
            <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="bg-white p-2 rounded-full">
                    <Bot className="w-6 h-6 text-[#9333EA]" />
                  </div>
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                </div>
                <div>
                  <div className="font-bold text-white">SiteBuildUp</div>
                  <div className="text-white/80 text-xs flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                    Online • Usually responds in minutes
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white transition-colors"
                aria-label="Close chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="h-96 overflow-y-auto p-4 space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-2 ${message.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  {message.type === "bot" && (
                    <div className="bg-[#9333EA] p-2 rounded-full h-8 w-8 shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div
                    className={`max-w-[75%] ${message.type === "user" ? "order-first" : ""}`}
                  >
                    <div
                      className={`rounded-2xl p-3 ${
                        message.type === "user"
                          ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white ml-auto"
                          : "bg-white/10 text-white"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-line">
                        {message.text}
                      </p>
                    </div>
                    {message.actions && (
                      <div className="mt-2 space-y-2">
                        {message.actions.map((action, idx) => (
                          <a
                            key={idx}
                            href={action.link}
                            className="block bg-white/10 hover:bg-white/20 text-white text-center py-2 px-4 rounded-lg text-sm font-medium transition-colors"
                          >
                            {action.label}
                          </a>
                        ))}
                      </div>
                    )}
                    <div className="text-white/40 text-xs mt-1">
                      {message.time}
                    </div>
                  </div>
                  {message.type === "user" && (
                    <div className="bg-[#06B6D4] p-2 rounded-full h-8 w-8 shrink-0">
                      <User className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-2 items-center">
                  <div className="bg-[#9333EA] p-2 rounded-full h-8 w-8">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white/10 rounded-2xl p-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            {showQuickActions && (
              <div className="p-4 border-t border-white/10">
                <div className="text-white/60 text-xs mb-2">Quick actions:</div>
                <div className="grid grid-cols-2 gap-2">
                  {quickActions.map((action) => (
                    <button
                      key={action.value}
                      onClick={() => handleQuickAction(action.value)}
                      className="bg-white/10 hover:bg-white/20 text-white text-sm py-2 px-3 rounded-lg transition-colors"
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="p-4 border-t border-white/10">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && handleSendMessage(inputValue)
                  }
                  placeholder="Type your message..."
                  className="flex-1 bg-white/10 text-white placeholder-white/40 px-4 py-3 rounded-xl border border-white/10 focus:border-[#9333EA] focus:outline-hidden"
                />
                <button
                  onClick={() => handleSendMessage(inputValue)}
                  className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white p-3 rounded-xl hover:scale-105 transition-transform"
                  aria-label="Send message"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <div className="text-white/40 text-xs mt-2 text-center">
                Powered by AI • Average response time: 2 minutes
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out forwards;
        }
        .delay-100 {
          animation-delay: 0.1s;
        }
        .delay-200 {
          animation-delay: 0.2s;
        }
      `}</style>
    </>
  );
}
