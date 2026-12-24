// @ts-nocheck
'use client';

import { useState } from 'react';
import { MessageSquare, Users, Plus, Settings } from 'lucide-react';
import MessageCenter from '@/components/MessageCenter';
import useUser from '@/utils/useUser';

export default function MessagesPage() {
  const { data: user, loading } = useUser();
  const [showNewConversation, setShowNewConversation] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20 flex items-center justify-center">
        <div className="text-center">
          <MessageSquare className="w-8 h-8 text-[#9333EA] animate-pulse mx-auto mb-4" />
          <p className="text-white/80">Loading messages...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <MessageSquare className="w-16 h-16 text-[#9333EA] mx-auto mb-6" />
          <h1 className="text-2xl font-bold text-white mb-4">Access Required</h1>
          <p className="text-white/70 mb-6">Please sign in to access your messages.</p>
          <a 
            href="/account/signin" 
            className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#9333EA]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#4F46E5]/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                Messages
              </h1>
              <p className="text-white/70">
                Stay connected with your team and projects
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => setShowNewConversation(true)}
                className="flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
              >
                <Plus className="w-4 h-4" />
                <span>New Chat</span>
              </button>
              
              <button className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <MessageSquare className="w-5 h-5 text-[#9333EA]" />
                <div>
                  <p className="text-white font-medium">All Conversations</p>
                  <p className="text-white/70 text-sm">Access all your chats</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <Users className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="text-white font-medium">Team Messages</p>
                  <p className="text-white/70 text-sm">Collaborate with your team</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <MessageSquare className="w-5 h-5 text-green-400" />
                <div>
                  <p className="text-white font-medium">Project Chats</p>
                  <p className="text-white/70 text-sm">Discuss project details</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Message Center */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
          <MessageCenter className="bg-transparent border-0 shadow-none h-[700px]" />
        </div>

        {/* Features Info */}
        <div className="mt-8 grid md:grid-cols-2 gap-6">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
              <MessageSquare className="w-5 h-5 mr-2 text-[#9333EA]" />
              Real-Time Messaging
            </h3>
            <ul className="text-white/70 text-sm space-y-2">
              <li>• Instant message delivery</li>
              <li>• Read receipts and status indicators</li>
              <li>• Message search and history</li>
              <li>• File and image sharing</li>
            </ul>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
              <Users className="w-5 h-5 mr-2 text-blue-400" />
              Team Collaboration
            </h3>
            <ul className="text-white/70 text-sm space-y-2">
              <li>• Project-based conversations</li>
              <li>• Team member mentions</li>
              <li>• Group chat functionality</li>
              <li>• Integration with project tasks</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}