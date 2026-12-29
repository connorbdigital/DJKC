// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Users, 
  Mail, 
  Clock, 
  TrendingUp,
  Search,
  Filter,
  Eye,
  Calendar,
  ArrowLeft,
  Download,
  RefreshCw
} from 'lucide-react';
import useUser from '@/utils/useUser';

export default function ChatDashboard() {
  const { data: user, loading } = useUser();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, with_email, recent

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user]);

  const fetchConversations = async () => {
    try {
      setLoadingData(true);
      const response = await fetch('/api/admin/chat-conversations');
      if (response.ok) {
        const data = await response.json();
        setConversations(data.conversations || []);
        setStats(data.stats || {});
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const response = await fetch(`/api/chatbot/conversations/${conversationId}/messages`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
        setSelectedConversation(conversationId);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.capturedEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.lastUserMessage?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === 'all' ||
                         (filterType === 'with_email' && conv.hasEmail) ||
                         (filterType === 'recent' && new Date(conv.updatedAt) > new Date(Date.now() - 24 * 60 * 60 * 1000));
    
    return matchesSearch && matchesFilter;
  });

  if (loading || loadingData) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60">Loading chat dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl text-white mb-4">Access Denied</h1>
          <p className="text-white/60 mb-6">Please sign in to access the chat dashboard</p>
          <a href="/account/signin" className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors">
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <a 
                href="/admin" 
                className="p-2 rounded-lg bg-white/10 text-white/80 hover:text-white hover:bg-white/20 transition-colors"
              >
                <ArrowLeft size={20} />
              </a>
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center">
                  <MessageSquare className="w-6 h-6 mr-2" />
                  Chat Dashboard
                </h1>
                <p className="text-white/60 mt-1">Manage AI chatbot conversations and leads</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={fetchConversations}
                className="p-2 rounded-lg bg-white/10 text-white/80 hover:text-white hover:bg-white/20 transition-colors"
              >
                <RefreshCw size={20} />
              </button>
              <button className="p-2 rounded-lg bg-white/10 text-white/80 hover:text-white hover:bg-white/20 transition-colors">
                <Download size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm font-medium">Total Conversations</p>
                <p className="text-2xl font-bold text-white mt-2">{stats?.total_conversations || 0}</p>
              </div>
              <MessageSquare className="w-8 h-8 text-blue-400" />
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm font-medium">Email Captures</p>
                <p className="text-2xl font-bold text-white mt-2">{stats?.conversations_with_email || 0}</p>
              </div>
              <Mail className="w-8 h-8 text-green-400" />
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm font-medium">Total Messages</p>
                <p className="text-2xl font-bold text-white mt-2">{stats?.total_messages || 0}</p>
              </div>
              <Users className="w-8 h-8 text-purple-400" />
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm font-medium">Today's Messages</p>
                <p className="text-2xl font-bold text-white mt-2">{stats?.messages_today || 0}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-400" />
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm font-medium">New Chats Today</p>
                <p className="text-2xl font-bold text-white mt-2">{stats?.conversations_today || 0}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-emerald-400" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Conversations List */}
          <div className="lg:col-span-2">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Conversations</h3>
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40" />
                    <input
                      type="text"
                      placeholder="Search conversations..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 text-sm focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="all">All</option>
                    <option value="with_email">With Email</option>
                    <option value="recent">Recent (24h)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {filteredConversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                      selectedConversation === conversation.id
                        ? 'bg-purple-500/20 border-purple-500/50'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                    onClick={() => fetchMessages(conversation.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="text-white font-medium text-sm">{conversation.title}</h4>
                          {conversation.hasEmail && (
                            <Mail className="w-4 h-4 text-green-400" />
                          )}
                        </div>
                        {conversation.capturedEmail && (
                          <p className="text-green-400 text-xs mb-1">📧 {conversation.capturedEmail}</p>
                        )}
                        {conversation.lastUserMessage && (
                          <p className="text-white/60 text-xs line-clamp-2">
                            {conversation.lastUserMessage.substring(0, 100)}...
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-white/40 text-xs">
                          {new Date(conversation.updatedAt).toLocaleDateString()}
                        </p>
                        <p className="text-white/60 text-xs mt-1">
                          {conversation.messageCount} messages
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredConversations.length === 0 && (
                  <div className="text-center py-8">
                    <MessageSquare className="w-12 h-12 text-white/20 mx-auto mb-4" />
                    <p className="text-white/40">No conversations found</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Message View */}
          <div className="lg:col-span-1">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-6">Messages</h3>
              
              {selectedConversation ? (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`p-3 rounded-lg ${
                        message.isBot 
                          ? 'bg-blue-500/20 border-l-4 border-blue-500' 
                          : 'bg-green-500/20 border-l-4 border-green-500'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-xs font-medium ${
                          message.isBot ? 'text-blue-400' : 'text-green-400'
                        }`}>
                          {message.isBot ? '🤖 AI Assistant' : '👤 User'}
                        </span>
                        <span className="text-white/40 text-xs">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-white/80 text-sm leading-relaxed">
                        {message.text}
                      </p>
                    </div>
                  ))}
                  {messages.length === 0 && (
                    <div className="text-center py-8">
                      <MessageSquare className="w-8 h-8 text-white/20 mx-auto mb-2" />
                      <p className="text-white/40 text-sm">No messages</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Eye className="w-12 h-12 text-white/20 mx-auto mb-4" />
                  <p className="text-white/40">Select a conversation to view messages</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}