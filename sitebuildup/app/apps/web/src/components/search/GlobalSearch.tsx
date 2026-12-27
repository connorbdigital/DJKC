// @ts-nocheck
"use client";
import { useState, useEffect, useRef } from "react";
import { Search, X, ArrowRight } from "lucide-react";
import { trackFirstParty } from "@/utils/analytics";

export default function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const searchRef = useRef(null);

  // All searchable content
  const searchableContent = [
    // Services
    {
      title: "Website Design",
      url: "/services/website-design",
      category: "Services",
    },
    {
      title: "Mobile Apps",
      url: "/services/mobile-apps",
      category: "Services",
    },
    {
      title: "AI Automation",
      url: "/services/ai-automation",
      category: "Services",
    },
    {
      title: "Business Automation",
      url: "/services/business-automation",
      category: "Services",
    },
    { title: "E-Commerce", url: "/services/e-commerce", category: "Services" },
    {
      title: "SEO & Marketing",
      url: "/services/seo-marketing",
      category: "Services",
    },

    // Main Pages
    { title: "Home", url: "/", category: "Pages" },
    { title: "Services", url: "/services", category: "Pages" },
    { title: "Portfolio", url: "/portfolio", category: "Pages" },
    { title: "About", url: "/about", category: "Pages" },
    { title: "Blog", url: "/blog", category: "Pages" },
    { title: "Contact", url: "/contact", category: "Pages" },
    {
      title: "Book Consultation",
      url: "/book-consultation",
      category: "Pages",
    },

    // Web App
    { title: "Dashboard", url: "/app", category: "Web App" },
    { title: "Projects", url: "/projects", category: "Web App" },
    { title: "Teams", url: "/teams", category: "Web App" },
    { title: "Messages", url: "/messages", category: "Web App" },
    { title: "AI Tools", url: "/ai-tools", category: "Web App" },

    // Keywords that might help users
    {
      title: "Custom Website",
      url: "/services/website-design",
      category: "Keywords",
    },
    {
      title: "App Development",
      url: "/services/mobile-apps",
      category: "Keywords",
    },
    { title: "Chatbot", url: "/services/ai-automation", category: "Keywords" },
    {
      title: "Online Store",
      url: "/services/e-commerce",
      category: "Keywords",
    },
    {
      title: "Google Rankings",
      url: "/services/seo-marketing",
      category: "Keywords",
    },
  ];

  // Search functionality — hits the real /api/search endpoint (blog posts + pages + services)
  useEffect(() => {
    if (query.trim() === "") {
      setResults([]);
      return;
    }

    const searchQuery = query.toLowerCase();

    // Instant local filtering for snappy UX
    const localFiltered = searchableContent
      .filter(
        (item) =>
          item.title.toLowerCase().includes(searchQuery) ||
          item.category.toLowerCase().includes(searchQuery),
      )
      .slice(0, 8);
    setResults(localFiltered);

    // Debounced server search for blog posts & full index
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (!res.ok) return;
        const data = await res.json();
        if ((!data.results || data.results.length === 0) && localFiltered.length === 0) {
          trackFirstParty("search_no_results", { source: "global_search" });
        }
        if (data.results && data.results.length > 0) {
          // Merge server results (dedupe by url), server results first
          const seen = new Set();
          const merged = [...data.results, ...localFiltered].filter((r) => {
            const key = r.url || r.href;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          setResults(merged.slice(0, 10));
        }
      } catch (err) {
        console.error("Search error:", err);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  // Keyboard shortcut (Cmd+K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <>
      {/* Search Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-6 z-50 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 group"
        title="Search (⌘K)"
      >
        <Search size={24} />
        <span className="absolute -top-10 right-0 bg-black/80 text-white text-xs px-2 py-1 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          Press ⌘K
        </span>
      </button>

      {/* Search Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[300] flex items-start justify-center pt-20 sm:pt-32">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs"></div>

          {/* Search Box */}
          <div
            ref={searchRef}
            className="relative z-10 bg-[#050510]/95 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl max-w-2xl w-full mx-4 overflow-hidden animate-slideDown"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 p-4 border-b border-white/10">
              <Search size={20} className="text-white/60" />
              <input
                type="text"
                placeholder="Search services, pages, features..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
                className="flex-1 bg-transparent text-white text-lg outline-hidden placeholder-white/60"
              />
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/60 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[400px] overflow-y-auto">
              {results.length > 0 ? (
                <div className="p-2">
                  {results.map((result, index) => {
                    const resultHref = result.url || result.href || "/";
                    const resultCategory = result.category || result.type || "";
                    return (
                      <a
                        key={index}
                        href={resultHref}
                        className="flex items-center justify-between p-3 rounded-lg hover:bg-white/10 transition-colors group"
                        onClick={() => setIsOpen(false)}
                      >
                        <div>
                          <div className="text-white font-medium">
                            {result.title}
                          </div>
                          <div className="text-white/50 text-sm">
                            {resultCategory}
                          </div>
                        </div>
                        <ArrowRight
                          size={16}
                          className="text-white/60 group-hover:text-white group-hover:translate-x-1 transition-all"
                        />
                      </a>
                    );
                  })}
                </div>
              ) : query.trim() !== "" ? (
                <div className="p-8 text-center text-white/60">
                  No results found for "{query}"
                </div>
              ) : (
                <div className="p-8">
                  <div className="text-white/60 text-sm mb-4">
                    Popular Searches:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["Website", "Mobile App", "AI Automation", "SEO"].map(
                      (term) => (
                        <button
                          key={term}
                          onClick={() => setQuery(term)}
                          className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm transition-colors"
                        >
                          {term}
                        </button>
                      ),
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
              <span>Press ESC to close</span>
              <span>↑↓ to navigate</span>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideDown {
          animation: slideDown 0.2s ease-out forwards;
        }
      `}</style>
    </>
  );
}
