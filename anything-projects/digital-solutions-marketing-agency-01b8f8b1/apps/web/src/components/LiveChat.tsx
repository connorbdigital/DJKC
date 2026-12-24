// @ts-nocheck
"use client";

import { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Send, Minimize2, User, Clock } from "lucide-react";

export default function LiveChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [pathname, setPathname] = useState("");
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "agent",
      text: "Hi there! 👋 How can we help you today?",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    setPathname(window.location.pathname);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Hide on bundle builder — it has its own enquiry flow
  if (pathname === "/bundle-builder") return null;

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const newMessage = {
      id: messages.length + 1,
      sender: "user",
      text: inputValue,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages([...messages, newMessage]);
    setInputValue("");
    setTyping(true);

    // Simulate agent response
    setTimeout(() => {
      setTyping(false);
      const agentResponse = {
        id: messages.length + 2,
        sender: "agent",
        text: "Thanks for reaching out! A team member will respond shortly. For immediate assistance, call us at 07842 630368 or email hello@sitebuildup.co.uk",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, agentResponse]);
    }, 1500);
  };

  const quickReplies = [
    "I need a website",
    "Pricing information",
    "Book a consultation",
    "Speak to sales",
  ];

  return (
    <>
      {/* Chat button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 left-6 z-[200] flex items-center gap-3 bg-linear-to-r from-[#4F46E5] to-[#7C3AED] text-white px-5 py-3.5 rounded-2xl font-semibold shadow-2xl shadow-purple-900/40 hover:shadow-purple-900/60 hover:scale-105 transition-all group"
        >
          <div className="relative">
            <MessageCircle className="w-6 h-6" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white animate-pulse" />
          </div>
          <span className="hidden sm:block">Chat with us</span>
          <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
            1
          </div>
        </button>
      )}

      {/* Chat window */}
      {isOpen && (
        <div
          className={`fixed bottom-6 left-6 z-[200] w-[380px] rounded-2xl shadow-2xl border border-white/10 overflow-hidden transition-all ${
            isMinimized ? "h-[60px]" : "h-[600px]"
          }`}
          style={{
            background: "rgba(7,7,20,0.98)",
            backdropFilter: "blur(24px)",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-linear-to-r from-[#4F46E5] to-[#7C3AED] border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-[#4F46E5]" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">
                  SiteBuildUp Support
                </h3>
                <p className="text-white/70 text-xs flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  Online
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Minimize2 className="w-4 h-4 text-white" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages */}
              <div className="h-[420px] overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        msg.sender === "user"
                          ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                          : "bg-white/10 text-white"
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                      <p className="text-xs opacity-60 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {msg.time}
                      </p>
                    </div>
                  </div>
                ))}

                {typing && (
                  <div className="flex justify-start">
                    <div className="bg-white/10 rounded-2xl px-4 py-3">
                      <div className="flex gap-1">
                        <div
                          className="w-2 h-2 bg-white/50 rounded-full animate-bounce"
                          style={{ animationDelay: "0ms" }}
                        />
                        <div
                          className="w-2 h-2 bg-white/50 rounded-full animate-bounce"
                          style={{ animationDelay: "150ms" }}
                        />
                        <div
                          className="w-2 h-2 bg-white/50 rounded-full animate-bounce"
                          style={{ animationDelay: "300ms" }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Quick replies */}
                {messages.length === 1 && (
                  <div className="space-y-2">
                    <p className="text-white/50 text-xs">Quick replies:</p>
                    <div className="flex flex-wrap gap-2">
                      {quickReplies.map((reply, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setInputValue(reply);
                            setTimeout(() => handleSend(), 100);
                          }}
                          className="px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#9333EA] rounded-lg text-xs text-white transition-all"
                        >
                          {reply}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-white/10">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Type your message..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-hidden focus:border-[#9333EA] transition-colors text-sm"
                  />
                  <button
                    onClick={handleSend}
                    className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white p-3 rounded-xl hover:opacity-90 transition-opacity"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-white/40 text-xs mt-2">
                  Avg. response time: &lt;2 minutes
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
