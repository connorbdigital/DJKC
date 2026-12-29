// @ts-nocheck
"use client";
export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] flex items-center justify-center text-center px-4">
      <div className="max-w-md w-full">
        <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-8 text-4xl">
          📡
        </div>
        
        <h1 className="text-3xl font-bold text-white mb-4">
          You're Currently Offline
        </h1>
        
        <p className="text-white/70 mb-8 text-lg">
          It looks like you've lost your internet connection. Don't worry - some content is still available to browse.
        </p>
        
        <div className="bg-white/5 border border-white/10 rounded-lg p-4 mb-8">
          <div className="flex items-center justify-center space-x-2">
            <div className="w-3 h-3 bg-red-400 rounded-full"></div>
            <span className="text-white/80">Offline</span>
          </div>
        </div>
        
        <div className="space-y-4">
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 px-6 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
          >
            Try Again
          </button>
          
          <a 
            href="/"
            className="block w-full bg-white/10 border border-white/20 text-white py-3 px-6 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200"
          >
            Browse Cached Pages
          </a>
        </div>
      </div>
    </div>
  );
}