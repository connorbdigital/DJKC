// @ts-nocheck
"use client";

import { useState, useEffect, useRef } from "react";
import {
  MessageCircle,
  Send,
  X,
  Clock,
  User,
  RefreshCw,
  Check,
  ChevronDown,
} from "lucide-react";

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminLiveChatPage() {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [statusFilter, setStatusFilter] = useState("active");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const pollRef = useRef(null);

  const fetchSessions = async () => {
    try {
      const res = await fetch(`/api/live-chat/admin?status=${statusFilter}`);
      const data = await res.json();
      if (data.sessions) setSessions(data.sessions);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (sessionId) => {
    try {
      const res = await fetch(`/api/live-chat/admin?sessionId=${sessionId}`);
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
        // Update unread count in sessions list
        setSessions((prev) =>
          prev.map((s) =>
            s.id === sessionId ? { ...s, unread_count: "0" } : s,
          ),
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 10000);
    return () => clearInterval(interval);
  }, [statusFilter]);

  useEffect(() => {
    if (selectedSession) {
      fetchMessages(selectedSession.id);
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = setInterval(
        () => fetchMessages(selectedSession.id),
        5000,
      );
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [selectedSession?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleReply = async () => {
    if (!reply.trim() || isSending || !selectedSession) return;
    setIsSending(true);
    try {
      const res = await fetch("/api/live-chat/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: selectedSession.id, content: reply }),
      });
      const data = await res.json();
      if (data.message) {
        setMessages((prev) => [...prev, data.message]);
        setReply("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const handleClose = async (sessionId) => {
    await fetch("/api/live-chat/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, action: "close" }),
    });
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    if (selectedSession?.id === sessionId) setSelectedSession(null);
  };

  return (
    <div className="min-h-screen bg-[#050510] flex flex-col">
      <div className="border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center">
            <MessageCircle size={16} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg">Live Chat — Admin</h1>
            <p className="text-white/50 text-xs">
              {sessions.length} {statusFilter} conversation
              {sessions.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/admin"
            className="text-white/50 hover:text-white text-sm transition-colors"
          >
            ← Admin
          </a>
          <button
            onClick={fetchSessions}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <RefreshCw size={16} className="text-white/60" />
          </button>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-hidden"
          >
            <option value="active">Active</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sessions list */}
        <div className="w-80 border-r border-white/10 flex flex-col shrink-0 overflow-y-auto">
          {loading ? (
            <div className="p-6 text-white/40 text-sm text-center">
              Loading conversations...
            </div>
          ) : sessions.length === 0 ? (
            <div className="p-6 text-center">
              <MessageCircle size={32} className="text-white/20 mx-auto mb-3" />
              <p className="text-white/40 text-sm">No {statusFilter} chats</p>
              <p className="text-white/20 text-xs mt-1">
                Conversations will appear here when visitors start chatting
              </p>
            </div>
          ) : (
            sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => setSelectedSession(session)}
                className={`w-full text-left p-4 border-b border-white/5 hover:bg-white/5 transition-colors ${
                  selectedSession?.id === session.id
                    ? "bg-white/10 border-l-2 border-l-[#9333EA]"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#9333EA]/40 to-[#4F46E5]/40 flex items-center justify-center shrink-0">
                      <User size={14} className="text-white/70" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-white text-sm font-medium truncate">
                        {session.visitor_name || "Anonymous"}
                      </div>
                      <div className="text-white/50 text-xs truncate">
                        {session.visitor_email || "No email"}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    {parseInt(session.unread_count) > 0 && (
                      <div className="w-5 h-5 bg-[#9333EA] rounded-full flex items-center justify-center text-[10px] text-white font-bold mb-1">
                        {session.unread_count}
                      </div>
                    )}
                    <div className="text-white/30 text-[10px]">
                      {timeAgo(session.last_message_at || session.updated_at)}
                    </div>
                  </div>
                </div>
                {session.last_message && (
                  <p className="text-white/40 text-xs mt-2 truncate pl-10">
                    {session.last_message}
                  </p>
                )}
              </button>
            ))
          )}
        </div>

        {/* Message thread */}
        {selectedSession ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Thread header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 shrink-0">
              <div>
                <div className="text-white font-semibold">
                  {selectedSession.visitor_name || "Anonymous visitor"}
                </div>
                <div className="text-white/50 text-xs">
                  {selectedSession.visitor_email || "No email"} ·{" "}
                  {selectedSession.page_url
                    ? new URL(selectedSession.page_url).pathname
                    : "/"}
                </div>
              </div>
              {statusFilter === "active" && (
                <button
                  onClick={() => handleClose(selectedSession.id)}
                  className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-400/50 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Check size={12} />
                  Close chat
                </button>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {messages.map((msg, i) => (
                <div
                  key={msg.id || i}
                  className={`flex gap-3 ${msg.sender_type === "agent" ? "justify-end" : "justify-start"}`}
                >
                  {msg.sender_type !== "agent" && (
                    <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 mt-1">
                      <User size={12} className="text-white/60" />
                    </div>
                  )}
                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                      msg.sender_type === "agent"
                        ? "bg-[#9333EA] text-white rounded-tr-xs"
                        : msg.sender_type === "system"
                          ? "bg-white/5 border border-white/10 text-white/50 text-xs italic"
                          : "bg-white/10 border border-white/10 text-white rounded-tl-xs"
                    }`}
                  >
                    {msg.sender_type !== "agent" &&
                      msg.sender_type !== "system" && (
                        <p className="text-[10px] text-white/50 mb-1">
                          {msg.sender_name || "Visitor"}
                        </p>
                      )}
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                    <p
                      className={`text-[10px] mt-1 ${msg.sender_type === "agent" ? "text-white/60 text-right" : "text-white/40"}`}
                    >
                      {formatTime(msg.created_at)}
                    </p>
                  </div>
                  {msg.sender_type === "agent" && (
                    <div className="w-7 h-7 rounded-full bg-[#9333EA]/30 border border-[#9333EA]/30 flex items-center justify-center shrink-0 mt-1">
                      <User size={12} className="text-[#C084FC]" />
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply input */}
            {statusFilter === "active" && (
              <div className="flex gap-3 p-4 border-t border-white/10 shrink-0">
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && !e.shiftKey && handleReply()
                  }
                  placeholder="Type your reply..."
                  className="flex-1 bg-white/10 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/40 focus:outline-hidden focus:border-[#9333EA] transition-colors"
                />
                <button
                  onClick={handleReply}
                  disabled={!reply.trim() || isSending}
                  className="px-5 py-2.5 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white text-sm font-semibold rounded-xl disabled:opacity-40 hover:opacity-90 transition-opacity flex items-center gap-2"
                >
                  <Send size={14} />
                  Send
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageCircle size={48} className="text-white/10 mx-auto mb-4" />
              <p className="text-white/30 text-sm">
                Select a conversation to reply
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
