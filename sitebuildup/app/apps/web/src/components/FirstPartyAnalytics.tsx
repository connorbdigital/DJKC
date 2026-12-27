"use client";

/**
 * First-party measurement, dispatched to our own /api/analytics/web and
 * stored in our own analytics_events table — page views, CTA clicks, booking
 * starts and finishes, searches that found nothing, and the Core Web Vitals
 * of the visit. Nothing is sent until the visitor's cookie choice allows
 * analytics (trackFirstParty checks), no identifier is generated or sent,
 * and a failure to measure never interrupts the page: every observer is
 * best-effort and wrapped.
 */
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackFirstParty } from "@/utils/analytics";

type VitalsEntry = PerformanceEntry & {
  value?: number;
  duration?: number;
  hadRecentInput?: boolean;
};

export default function FirstPartyAnalytics() {
  const pathname = usePathname();

  /* One page view per route, including the first landing. */
  useEffect(() => {
    if (pathname) trackFirstParty("page_view", {});
  }, [pathname]);

  /* CTA clicks: anything explicitly labelled, plus the paths that lead to a
     booking or a conversation — the moments the funnel turns on. Labels are
     the site's own words (button text), truncated; nothing about the reader. */
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const el = target?.closest?.("a, button") as HTMLElement | null;
      if (!el) return;
      const href = el.getAttribute("href") ?? "";
      if (el.getAttribute("data-track") === "cta" || /book-consultation|contact/.test(href)) {
        trackFirstParty("cta_click", {
          label: (el.textContent ?? "").trim().slice(0, 60),
        });
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  /* Core Web Vitals, measured on the real visit and sent once, when the tab
     is hidden or the page is left: LCP (largest paint), CLS (layout shift,
     excluding shifts right after input), INP (worst interaction latency,
     Event Timing where the browser offers it) and FCP/TTFB for context. */
  useEffect(() => {
    let lcp = 0;
    let cls = 0;
    let inp = 0;
    let fcp = 0;
    let ttfb = 0;
    let sent = false;

    const flush = () => {
      if (sent) return;
      sent = true;
      trackFirstParty("web_vitals", {
        lcp: Math.round(lcp),
        cls: Math.round(cls * 1000) / 1000,
        inp: Math.round(inp),
        fcp: Math.round(fcp),
        ttfb: Math.round(ttfb),
      });
    };

    try {
      const nav = performance.getEntriesByType(
        "navigation",
      )[0] as PerformanceNavigationTiming | undefined;
      if (nav) ttfb = nav.responseStart;

      const observe = (type: string, collect: (entry: VitalsEntry) => void) => {
        try {
          const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) collect(entry as VitalsEntry);
          });
          observer.observe({ type, buffered: true });
        } catch {
          /* This browser does not offer that entry type; measure the rest. */
        }
      };

      observe("largest-contentful-paint", (entry) => {
        lcp = Math.max(lcp, entry.startTime || 0);
      });
      observe("layout-shift", (entry) => {
        if (!entry.hadRecentInput) cls += entry.value ?? 0;
      });
      observe("paint", (entry) => {
        if (entry.name === "first-contentful-paint") fcp = entry.startTime || 0;
      });
      observe("event", (entry) => {
        inp = Math.max(inp, entry.duration ?? 0);
      });

      const onVisibility = () => {
        if (document.visibilityState === "hidden") flush();
      };
      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("pagehide", flush);
      return () => {
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("pagehide", flush);
      };
    } catch {
      return undefined;
    }
  }, []);

  return null;
}
