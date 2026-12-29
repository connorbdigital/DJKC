// @ts-nocheck
"use client";
import { Zap, Eye } from "lucide-react";

export function UnauthenticatedView({ onEnterDemoMode }) {
  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Zap size={40} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-4">
          Digital Solutions Platform
        </h1>
        <p className="text-white/80 mb-8">
          Transform your business with our comprehensive digital solutions and
          AI-powered tools.
        </p>

        <div className="space-y-4">
          <button
            onClick={onEnterDemoMode}
            className="block w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2"
          >
            <Eye size={20} />
            <span>Explore Demo</span>
          </button>

          <div className="flex space-x-3">
            <a
              href="/account/signin"
              className="flex-1 backdrop-blur-xl bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200 text-center"
            >
              Sign In
            </a>
            <a
              href="/account/signup"
              className="flex-1 bg-white/20 border border-white/30 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/30 transition-all duration-200 text-center"
            >
              Sign Up
            </a>
          </div>

          <a
            href="/"
            className="block text-white/60 hover:text-white transition-colors text-sm"
          >
            ← Back to Homepage
          </a>
        </div>
      </div>
    </div>
  );
}
