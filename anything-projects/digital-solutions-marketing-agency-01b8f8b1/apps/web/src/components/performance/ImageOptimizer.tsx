// @ts-nocheck
"use client";

import { useState, useEffect, useRef } from "react";

/**
 * Optimized Image component with lazy loading and intersection observer
 * Prevents layout shift and improves LCP
 */
export default function ImageOptimizer({
  src,
  alt,
  width,
  height,
  className = "",
  priority = false,
  quality = 80,
  ...props
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(priority);
  const imgRef = useRef(null);

  useEffect(() => {
    if (priority) return; // Skip intersection observer for priority images

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: "50px", // Start loading 50px before image enters viewport
        threshold: 0.01,
      },
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [priority]);

  // Generate srcset for responsive images
  const generateSrcSet = (src) => {
    if (!src) return "";
    const sizes = [640, 750, 828, 1080, 1200, 1920];
    return sizes
      .map((size) => `${src}?w=${size}&q=${quality} ${size}w`)
      .join(", ");
  };

  return (
    <div
      ref={imgRef}
      className={`relative overflow-hidden ${className}`}
      style={{
        aspectRatio: width && height ? `${width}/${height}` : "auto",
        backgroundColor: "#1a1a2e", // Prevent layout shift with placeholder color
      }}
    >
      {(isInView || priority) && (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          srcSet={generateSrcSet(src)}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          onLoad={() => setIsLoaded(true)}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
          {...props}
        />
      )}

      {/* Loading placeholder */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-linear-to-br from-[#1a1a3e] to-[#262654] animate-pulse" />
      )}
    </div>
  );
}
