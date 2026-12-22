// @ts-nocheck
"use client";
import { useEffect, useRef, useState } from "react";

// Defers rendering of below-fold sections until the user scrolls near them.
// This cuts initial render/hydration work dramatically on long pages,
// improving LCP and interactivity (the main page-speed killers).
export default function LazySection({
  children,
  height = "auto",
  placeholder = null,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // If IntersectionObserver is unavailable, render immediately (SSR safety)
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      // Start loading slightly before the section enters the viewport
      { rootMargin: "600px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ minHeight: visible ? undefined : height }}>
      {visible ? children : placeholder}
    </div>
  );
}
