// @ts-nocheck
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  MessageCircle,
  Send,
  Bot,
  User,
  Sparkles,
  X,
  Minimize2,
  Maximize2,
  RefreshCw,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Zap,
} from "lucide-react";
import useHandleStreamResponse from "@/utils/useHandleStreamResponse";

export default function AIChatbot({ isOpen, onToggle }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm your AI assistant. I can help you with:\n\n• Web development questions\n• Digital marketing strategies\n• Business automation ideas\n• Technical support\n• Project planning\n\nHow can I assist you today?",
      timestamp: Date.now(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState("");
  const [isMinimized, setIsMinimized] = useState(false);
  const [conversation, setConversation] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Handle streaming responses
  const handleFinish = useCallback((message) => {
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: message,
        timestamp: Date.now(),
      },
    ]);
    setStreamingMessage("");
    setIsLoading(false);
  }, []);

  const handleStreamResponse = useHandleStreamResponse({
    onChunk: setStreamingMessage,
    onFinish: handleFinish,
  });

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage = {
      role: "user",
      content: inputValue.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Create conversation context for AI
      const conversationMessages = [
        {
          role: "system",
          content: `You are an expert AI assistant for Pro Web Services, a digital solutions company specializing in:

- Web Development & Design
- Mobile App Development  
- AI & Business Automation
- Digital Marketing & SEO
- E-commerce Solutions

Your personality:
- Professional yet friendly and approachable
- Technical expertise with clear explanations
- Solution-oriented and helpful
- Knowledgeable about latest tech trends
- Focused on business growth and ROI

Guidelines:
- Provide actionable, specific advice
- Ask clarifying questions when needed
- Suggest relevant services when appropriate
- Keep responses concise but comprehensive
- Use bullet points and formatting for clarity
- Include examples when helpful

Current context: You're helping potential clients and existing customers with their digital transformation needs.`,
        },
        ...messages,
        userMessage,
      ];

      const response = await fetch("/integrations/chat-gpt/conversationgpt4", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: conversationMessages,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get AI response");
      }

      handleStreamResponse(response);
    } catch (error) {
      console.error("AI Chat Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I apologize, but I'm experiencing technical difficulties. Please try again in a moment, or contact our support team for immediate assistance.",
          timestamp: Date.now(),
          isError: true,
        },
      ]);
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action) => {
    const quickActions = {
      pricing: "What are your pricing options for web development?",
      services: "What services do you offer?",
      portfolio: "Can you show me examples of your work?",
      consultation: "How can I schedule a consultation?",
      timeline: "What's the typical timeline for a web project?",
      support: "What kind of ongoing support do you provide?",
    };

    if (quickActions[action]) {
      setInputValue(quickActions[action]);
      inputRef.current?.focus();
    }
  };

  const copyMessage = (content) => {
    navigator.clipboard.writeText(content);
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Chat cleared! How can I help you today?",
        timestamp: Date.now(),
      },
    ]);
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed bottom-6 left-6 w-96 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl z-[9999] flex flex-col transition-all duration-300 ${isMinimized ? "h-16" : "h-[600px] max-h-[calc(100vh-80px)]"}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center">
            <Bot size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">AI Assistant</h3>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-white/60 text-xs">Online</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            {isMinimized ? (
              <Maximize2 size={16} className="text-white/70" />
            ) : (
              <Minimize2 size={16} className="text-white/70" />
            )}
          </button>
          <button
            onClick={clearChat}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            title="Clear chat"
          >
            <RefreshCw size={16} className="text-white/70" />
          </button>
          <button
            onClick={onToggle}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={16} className="text-white/70" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Quick Actions */}
          <div className="p-4 border-b border-white/10 shrink-0">
            <div className="flex flex-wrap gap-2">
              {[
                { key: "services", label: "Services", icon: Zap },
                { key: "pricing", label: "Pricing", icon: Sparkles },
                { key: "consultation", label: "Consult", icon: MessageCircle },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => handleQuickAction(key)}
                  className="flex items-center space-x-1 px-3 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs text-white/80 transition-colors"
                >
                  <Icon size={12} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl p-3 ${
                    message.role === "user"
                      ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                      : message.isError
                        ? "bg-red-500/20 border border-red-500/30 text-red-200"
                        : "bg-white/10 text-white"
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {message.role === "assistant" && (
                      <Bot
                        size={16}
                        className="text-[#9333EA] mt-1 shrink-0"
                      />
                    )}
                    <div className="flex-1">
                      <div className="text-sm leading-relaxed whitespace-pre-line">
                        {message.content}
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs opacity-60">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </span>
                        {message.role === "assistant" && !message.isError && (
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => copyMessage(message.content)}
                              className="p-1 hover:bg-white/10 rounded-sm transition-colors"
                              title="Copy message"
                            >
                              <Copy size={12} className="opacity-60" />
                            </button>
                            <button
                              className="p-1 hover:bg-white/10 rounded-sm transition-colors"
                              title="Good response"
                            >
                              <ThumbsUp size={12} className="opacity-60" />
                            </button>
                            <button
                              className="p-1 hover:bg-white/10 rounded-sm transition-colors"
                              title="Poor response"
                            >
                              <ThumbsDown size={12} className="opacity-60" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Streaming message */}
            {streamingMessage && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-2xl p-3 bg-white/10 text-white">
                  <div className="flex items-start space-x-2">
                    <Bot
                      size={16}
                      className="text-[#9333EA] mt-1 shrink-0"
                    />
                    <div className="flex-1">
                      <div className="text-sm leading-relaxed whitespace-pre-line">
                        {streamingMessage}
                        <span className="animate-pulse">|</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Loading indicator */}
            {isLoading && !streamingMessage && (
              <div className="flex justify-start">
                <div className="rounded-2xl p-3 bg-white/10">
                  <div className="flex items-center space-x-2">
                    <Bot size={16} className="text-[#9333EA]" />
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-white/60 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-white/60 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input - Fixed at bottom with proper z-index */}
          <div className="p-4 border-t border-white/10 bg-white/5 backdrop-blur-xl shrink-0">
            <form onSubmit={handleSubmit} className="flex space-x-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:border-[#9333EA] focus:ring-2 focus:ring-[#9333EA]/50 transition-all"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className="p-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl text-white hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shrink-0"
              >
                <Send size={20} />
              </button>
            </form>
            <p className="text-xs text-white/40 mt-2 text-center">
              AI responses may contain errors. Always verify important
              information.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
