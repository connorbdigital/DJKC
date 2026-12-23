// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { Phone, MessageCircle, Mail } from "lucide-react";

export default function MobileOptimizations() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  if (!isMobile) return null;

  return (
    <>
      {/* Mobile Quick Actions Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-linear-to-r from-[#1a1a3e] to-[#262654] border-t-2 border-[#9333EA] shadow-2xl">
        <div className="grid grid-cols-3 gap-2 p-3">
          {/* One-tap Calling */}
          <a
            href="tel:+447842630368"
            className="flex flex-col items-center gap-1 bg-green-500 hover:bg-green-600 text-white py-3 px-2 rounded-xl transition-all"
          >
            <Phone size={20} />
            <span className="text-xs font-bold">Call Now</span>
          </a>

          {/* WhatsApp */}
          <a
            href="https://wa.me/447842630368?text=Hi,%20I'm%20interested%20in%20your%20services"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1 bg-[#25D366] hover:bg-[#20BA5A] text-white py-3 px-2 rounded-xl transition-all"
          >
            <MessageCircle size={20} />
            <span className="text-xs font-bold">WhatsApp</span>
          </a>

          {/* Email */}
          <a
            href="mailto:hello@sitebuildup.co.uk?subject=Website%20Inquiry"
            className="flex flex-col items-center gap-1 bg-[#9333EA] hover:bg-[#7C3AED] text-white py-3 px-2 rounded-xl transition-all"
          >
            <Mail size={20} />
            <span className="text-xs font-bold">Email</span>
          </a>
        </div>
      </div>

      {/* Add bottom padding to content to prevent overlap */}
      <style jsx global>{`
        body {
          padding-bottom: 80px;
        }
        @media (min-width: 768px) {
          body {
            padding-bottom: 0;
          }
        }
      `}</style>
    </>
  );
}
