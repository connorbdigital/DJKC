// @ts-nocheck
"use client";
import { useState, useEffect } from "react";

export function useCounterAnimation(
  targets = {},
  duration = 2000,
  delay = 500,
) {
  // Initialize with safe defaults
  const safeTargets = targets && typeof targets === "object" ? targets : {};

  const [counters, setCounters] = useState(
    Object.keys(safeTargets).reduce((acc, key) => ({ ...acc, [key]: 0 }), {}),
  );

  useEffect(() => {
    // Skip animation on server-side rendering
    if (typeof window === "undefined") {
      setCounters(safeTargets);
      return;
    }

    const animateCounters = () => {
      try {
        const steps = 60;
        const increment = duration / steps;

        let step = 0;
        const timer = setInterval(() => {
          step++;
          const progress = Math.min(step / steps, 1); // Ensure progress doesn't exceed 1

          const newCounters = Object.keys(safeTargets).reduce((acc, key) => {
            const targetValue = safeTargets[key];
            const currentValue = Math.floor(targetValue * progress);
            return { ...acc, [key]: currentValue };
          }, {});

          setCounters(newCounters);

          if (step >= steps) {
            clearInterval(timer);
            setCounters(safeTargets); // Ensure final values are exact
          }
        }, increment);

        return timer;
      } catch (error) {
        console.error("Counter animation error:", error);
        setCounters(safeTargets); // Fallback to final values
        return null;
      }
    };

    const delayTimer = setTimeout(() => {
      const animationTimer = animateCounters();

      // Cleanup function for animation timer
      return () => {
        if (animationTimer) {
          clearInterval(animationTimer);
        }
      };
    }, delay);

    // Cleanup delay timer
    return () => {
      clearTimeout(delayTimer);
    };
  }, [JSON.stringify(safeTargets), duration, delay]); // Use JSON.stringify for stable dependency

  return counters;
}
