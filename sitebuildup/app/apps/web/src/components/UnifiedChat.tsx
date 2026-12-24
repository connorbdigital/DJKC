// @ts-nocheck
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  Sparkles,
  Minimize2,
  Maximize2,
  RefreshCw,
  Phone,
  Mail,
  Zap,
  ChevronDown,
} from "lucide-react";
import useHandleStreamResponse from "@/utils/useHandleStreamResponse";

const SESSION_KEY = "sbu_live_chat_token";

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ───── AI CHAT TAB ─────
function AIChatTab() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm the SiteBuildUp AI assistant 🤖 I can answer questions about our services, pricing, timelines, and help you figure out what you need. What can I help with?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState("");
  const endRef = useRef(null);
  const inputRef = useRef(null);

  const { handleStreamResponse } = useHandleStreamResponse({
    onChunk: (content) => setStreamingMessage(content),
    onFinish: (content) => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content, timestamp: new Date() },
      ]);
      setStreamingMessage("");
      setIsLoading(false);
    },
  });

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingMessage]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = {
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const conversationMessages = [
        {
          role: "system",
          content: `You are the AI assistant for SiteBuildUp, a UK digital agency. You help potential clients understand services, pricing, and next steps. Be helpful, honest, and concise. Services include: Website Design (from £795), Mobile Apps (from £4,997), AI Automation (from £1,497), Workflow Automation (from £997), SEO & Marketing (from £497/mo), E-Commerce (from £1,495). Always encourage booking a free consultation at /book-consultation for specific quotes. Phone: 07842 630368. Email: hello@sitebuildup.co.uk.`,
        },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: userMsg.content },
      ];

      const response = await fetch("/integrations/chat-gpt/conversationgpt4", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversationMessages, stream: true }),
      });

      if (!response.ok) throw new Error("AI response failed");
      handleStreamResponse(response);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I couldn't connect right now. Please try the Live Chat tab or call us on 07842 630368.",
          timestamp: new Date(),
          isError: true,
        },
      ]);
      setIsLoading(false);
    }
  };

  const quickActions = [
    "What services do you offer?",
    "How much does a website cost?",
    "How long does a project take?",
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center shrink-0 mt-1">
                <Bot size={14} className="text-white" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                msg.role === "user"
                  ? "bg-[#9333EA] text-white rounded-tr-xs"
                  : msg.isError
                    ? "bg-red-900/30 border border-red-500/30 text-white/80"
                    : "bg-white/10 text-white border border-white/10 rounded-tl-xs"
              }`}
            >
              <p className="leading-relaxed">{msg.content}</p>
              <p
                className={`text-[10px] mt-1 ${msg.role === "user" ? "text-white/60 text-right" : "text-white/40"}`}
              >
                {formatTime(msg.timestamp)}
              </p>
            </div>
            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-1">
                <User size={14} className="text-white/70" />
              </div>
            )}
          </div>
        ))}

        {streamingMessage && (
          <div className="flex gap-2 justify-start">
            <div className="w-7 h-7 rounded-full bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center shrink-0 mt-1">
              <Bot size={14} className="text-white" />
            </div>
            <div className="max-w-[80%] bg-white/10 border border-white/10 rounded-2xl rounded-tl-xs px-3 py-2 text-sm text-white">
              <p className="leading-relaxed">{streamingMessage}</p>
            </div>
          </div>
        )}

        {isLoading && !streamingMessage && (
          <div className="flex gap-2">
            <div className="w-7 h-7 rounded-full bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center shrink-0">
              <Bot size={14} className="text-white" />
            </div>
            <div className="bg-white/10 border border-white/10 rounded-2xl rounded-tl-xs px-3 py-2">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-white/50 animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.length === 1 && (
          <div className="space-y-2">
            {quickActions.map((q) => (
              <button
                key={q}
                onClick={() => {
                  setInput(q);
                  setTimeout(() => handleSubmit(), 100);
                }}
                className="block w-full text-left text-xs text-white/70 bg-white/5 border border-white/10 rounded-lg px-3 py-2 hover:bg-white/10 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex gap-2 p-3 border-t border-white/10"
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything..."
          disabled={isLoading}
          className="flex-1 bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-hidden focus:border-[#9333EA] transition-colors"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="w-9 h-9 rounded-xl bg-linear-to-r from-[#9333EA] to-[#4F46E5] flex items-center justify-center shrink-0 disabled:opacity-40 transition-opacity hover:opacity-90"
        >
          <Send size={14} className="text-white" />
        </button>
      </form>
    </div>
  );
}

// ───── LIVE CHAT TAB ─────
function LiveChatTab() {
  const [sessionToken, setSessionToken] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [visitorName, setVisitorName] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [started, setStarted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [lastPollTime, setLastPollTime] = useState(null);
  const endRef = useRef(null);
  const pollRef = useRef(null);

  useEffect(() => {
    const stored = localStorage.getItem(SESSION_KEY);
    if (stored) {
      initSession(stored);
    }
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const initSession = async (token) => {
    try {
      const res = await fetch("/api/live-chat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionToken: token }),
      });
      const data = await res.json();
      if (data.session) {
        setSessionToken(data.session.session_token);
        setSessionId(data.session.id);
        setStarted(true);
        fetchMessages(data.session.session_token);
        startPolling(data.session.session_token);
      }
    } catch (err) {
      console.error("Session init error:", err);
    }
  };

  const startSession = async () => {
    if (!visitorName.trim()) return;
    try {
      const res = await fetch("/api/live-chat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorName,
          visitorEmail,
          pageUrl: typeof window !== "undefined" ? window.location.href : "",
        }),
      });
      const data = await res.json();
      if (data.session) {
        localStorage.setItem(SESSION_KEY, data.session.session_token);
        setSessionToken(data.session.session_token);
        setSessionId(data.session.id);
        setStarted(true);
        fetchMessages(data.session.session_token);
        startPolling(data.session.session_token);
      }
    } catch (err) {
      console.error("Start session error:", err);
    }
  };

  const fetchMessages = useCallback(async (token) => {
    try {
      const res = await fetch(`/api/live-chat/messages?sessionToken=${token}`);
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
        if (data.messages.length > 0) {
          setLastPollTime(data.messages[data.messages.length - 1].created_at);
        }
      }
    } catch (err) {
      console.error("Fetch messages error:", err);
    }
  }, []);

  const pollMessages = useCallback(async (token, since) => {
    try {
      const url = since
        ? `/api/live-chat/messages?sessionToken=${token}&since=${encodeURIComponent(since)}`
        : `/api/live-chat/messages?sessionToken=${token}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.messages && data.messages.length > 0) {
        setMessages((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          const newMsgs = data.messages.filter((m) => !existingIds.has(m.id));
          return newMsgs.length > 0 ? [...prev, ...newMsgs] : prev;
        });
        setLastPollTime(data.messages[data.messages.length - 1].created_at);
      }
    } catch (err) {
      console.error("Poll error:", err);
    }
  }, []);

  const startPolling = (token) => {
    if (pollRef.current) clearInterval(pollRef.current);
    let lastTime = null;
    pollRef.current = setInterval(() => {
      setLastPollTime((prev) => {
        lastTime = prev;
        return prev;
      });
      pollMessages(token, lastTime);
    }, 4000);
  };

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const handleSend = async () => {
    if (!input.trim() || isSending || !sessionToken) return;
    const text = input.trim();
    setInput("");
    setIsSending(true);

    try {
      const res = await fetch("/api/live-chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionToken,
          content: text,
          senderType: "visitor",
          senderName: visitorName,
        }),
      });
      const data = await res.json();
      if (data.message) {
        setMessages((prev) => [...prev, data.message]);
        setLastPollTime(data.message.created_at);
      }
    } catch (err) {
      console.error("Send error:", err);
    } finally {
      setIsSending(false);
    }
  };

  if (!started) {
    return (
      <div className="flex flex-col h-full p-5 justify-center">
        <div className="space-y-4">
          <div className="text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-linear-to-br from-green-500 to-emerald-600 flex items-center justify-center mb-3">
              <MessageCircle size={28} className="text-white" />
            </div>
            <h3 className="text-white font-bold text-lg">Chat with us</h3>
            <p className="text-white/60 text-sm mt-1">
              We're usually online Mon–Fri, 9am–6pm UK time
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-white/70 text-xs font-medium block mb-1.5">
                Your name *
              </label>
              <input
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="e.g. John Smith"
                className="w-full bg-white/10 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/40 focus:outline-hidden focus:border-green-500 transition-colors"
              />
            </div>
            <div>
              <label className="text-white/70 text-xs font-medium block mb-1.5">
                Email (optional)
              </label>
              <input
                type="email"
                value={visitorEmail}
                onChange={(e) => setVisitorEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-white/10 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/40 focus:outline-hidden focus:border-green-500 transition-colors"
              />
            </div>
            <button
              onClick={startSession}
              disabled={!visitorName.trim()}
              className="w-full bg-linear-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-semibold text-sm disabled:opacity-40 hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <MessageCircle size={16} />
              Start Chat
            </button>
          </div>

          <div className="border-t border-white/10 pt-4 space-y-2">
            <p className="text-white/40 text-xs text-center mb-2">
              Or reach us directly
            </p>
            <a
              href="tel:07842630368"
              className="flex items-center gap-2 text-white/70 hover:text-white text-sm transition-colors"
            >
              <Phone size={14} className="text-green-400" />
              07842 630368
            </a>
            <a
              href="mailto:hello@sitebuildup.co.uk"
              className="flex items-center gap-2 text-white/70 hover:text-white text-sm transition-colors"
            >
              <Mail size={14} className="text-green-400" />
              hello@sitebuildup.co.uk
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border-b border-white/10">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-green-400 text-xs font-medium">
          Connected — agent will respond shortly
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={msg.id || i}
            className={`flex gap-2 ${msg.sender_type === "visitor" ? "justify-end" : "justify-start"}`}
          >
            {msg.sender_type !== "visitor" && (
              <div className="w-7 h-7 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center shrink-0 mt-1">
                <User size={12} className="text-green-400" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                msg.sender_type === "visitor"
                  ? "bg-[#9333EA] text-white rounded-tr-xs"
                  : "bg-white/10 text-white border border-white/10 rounded-tl-xs"
              }`}
            >
              {msg.sender_type !== "visitor" && (
                <p className="text-[10px] text-green-400 font-semibold mb-1">
                  {msg.sender_name || "SiteBuildUp Team"}
                </p>
              )}
              <p className="leading-relaxed">{msg.content}</p>
              <p
                className={`text-[10px] mt-1 ${msg.sender_type === "visitor" ? "text-white/60 text-right" : "text-white/40"}`}
              >
                {formatTime(msg.created_at)}
              </p>
            </div>
            {msg.sender_type === "visitor" && (
              <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-1">
                <User size={12} className="text-white/70" />
              </div>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="flex gap-2 p-3 border-t border-white/10">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
          placeholder="Type your message..."
          className="flex-1 bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-hidden focus:border-green-500 transition-colors"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isSending}
          className="w-9 h-9 rounded-xl bg-linear-to-r from-green-500 to-emerald-600 flex items-center justify-center shrink-0 disabled:opacity-40 hover:opacity-90 transition-opacity"
        >
          <Send size={14} className="text-white" />
        </button>
      </div>
    </div>
  );
}

// ───── MAIN UNIFIED CHAT ─────
export default function UnifiedChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeTab, setActiveTab] = useState("ai");
  const [showBadge, setShowBadge] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowBadge(true), 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => {
          setIsOpen(true);
          setShowBadge(false);
        }}
        className="fixed bottom-5 left-4 sm:bottom-6 sm:left-6 z-[140] w-14 h-14 rounded-2xl bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center shadow-2xl shadow-purple-900/50 hover:scale-105 transition-all group"
        aria-label="Open chat"
      >
        <MessageCircle size={24} className="text-white" />
        {showBadge && (
          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-green-500 rounded-full border-2 border-[#050510] flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
          </span>
        )}
      </button>

      {/* Backdrop */}
      {isOpen && !isMinimized && (
        <div
          className="fixed inset-0 bg-black/30 z-[148]"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Chat window */}
      {isOpen && (
        <div
          className={`fixed left-4 right-4 bottom-4 sm:left-6 sm:right-auto sm:bottom-24 sm:w-[360px] z-[149] flex flex-col rounded-2xl shadow-2xl border border-white/10 transition-all duration-300 ${
            isMinimized ? "h-14" : "h-[72dvh] sm:h-[520px]"
          }`}
          style={{
            background: "rgba(7,7,20,0.97)",
            backdropFilter: "blur(24px)",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10 shrink-0 rounded-t-2xl bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center">
                  <Sparkles size={16} className="text-white" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-[#050510]" />
              </div>
              <div>
                <div className="text-white font-bold text-sm">
                  SiteBuildUp Chat
                </div>
                <div className="text-white/50 text-xs">
                  AI help or speak to a human
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
              >
                {isMinimized ? (
                  <Maximize2 size={14} className="text-white/60" />
                ) : (
                  <Minimize2 size={14} className="text-white/60" />
                )}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={14} className="text-white/60" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Tab switcher */}
              <div className="flex border-b border-white/10 shrink-0">
                <button
                  onClick={() => setActiveTab("ai")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold transition-colors ${
                    activeTab === "ai"
                      ? "text-[#C084FC] border-b-2 border-[#9333EA]"
                      : "text-white/50 hover:text-white/70"
                  }`}
                >
                  <Bot size={14} />
                  AI Assistant
                </button>
                <button
                  onClick={() => setActiveTab("live")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold transition-colors ${
                    activeTab === "live"
                      ? "text-green-400 border-b-2 border-green-500"
                      : "text-white/50 hover:text-white/70"
                  }`}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                  Live Chat
                </button>
              </div>

              {/* Tab content */}
              <div className="flex-1 overflow-hidden">
                {activeTab === "ai" ? <AIChatTab /> : <LiveChatTab />}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
