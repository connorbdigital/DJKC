// @ts-nocheck
'use client';

import { useEffect } from 'react';

export default function MobileRedirectPage() {
  useEffect(() => {
    // Redirect to the home page when someone accesses /mobile on web
    window.location.href = '/';
  }, []);

  return (
    <div className="min-h-screen bg-[#0f0f25] flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-linear-to-br from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-4">
          <span className="text-white font-bold text-2xl">DS</span>
        </div>
        <h1 className="text-white text-2xl font-bold mb-2">Digital Solutions</h1>
        <p className="text-white/80 mb-4">Redirecting to main website...</p>
        <div className="w-8 h-8 border-4 border-[#9333EA] border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    </div>
  );
}