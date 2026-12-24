// @ts-nocheck
"use client";
import { useEffect, useRef } from 'react';

export function usePerformance(name) {
  const startTime = useRef(Date.now());

  useEffect(() => {
    // Mark component mount
    if (performance?.mark) {
      performance.mark(`${name}-start`);
    }

    return () => {
      // Mark component unmount and measure
      if (performance?.mark && performance?.measure) {
        performance.mark(`${name}-end`);
        performance.measure(`${name}-duration`, `${name}-start`, `${name}-end`);
        
        // Log slow components (over 100ms)
        const entries = performance.getEntriesByName(`${name}-duration`);
        if (entries.length > 0 && entries[0].duration > 100) {
          console.warn(`Slow component: ${name} took ${entries[0].duration.toFixed(2)}ms`);
        }
      }
    };
  }, [name]);

  // Track render time
  const renderTime = Date.now() - startTime.current;
  if (renderTime > 50) {
    console.warn(`Slow render: ${name} took ${renderTime}ms to render`);
  }
}

export function useLazyLoad(callback, options = {}) {
  const elementRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          callback();
          observer.disconnect();
        }
      },
      {
        threshold: 0.1,
        ...options
      }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, [callback, options]);

  return elementRef;
}