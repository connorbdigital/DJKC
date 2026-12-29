// @ts-nocheck
"use client";
import { useState, useEffect, useRef } from "react";

export function useOptimizedImages() {
  const [supportsWebP, setSupportsWebP] = useState(true);

  useEffect(() => {
    // Check WebP support
    const checkWebPSupport = () => {
      const canvas = document.createElement("canvas");
      if (canvas.getContext && canvas.getContext("2d")) {
        return canvas.toDataURL("image/webp").indexOf("data:image/webp") === 0;
      }
      return false;
    };

    setSupportsWebP(checkWebPSupport());
  }, []);

  const getOptimizedImageUrl = (url, options = {}) => {
    const { width, quality = 80, format } = options;

    // If using a CDN like Cloudinary or Uploadcare
    if (url.includes("ucarecdn.com")) {
      let optimized = url;

      // Add format
      const imageFormat = format || (supportsWebP ? "webp" : "auto");
      optimized += `/-/format/${imageFormat}/`;

      // Add quality
      optimized += `-/quality/${quality}/`;

      // Add width if specified
      if (width) {
        optimized += `-/resize/${width}x/`;
      }

      // Progressive loading
      optimized += "-/progressive/yes/";

      return optimized;
    }

    return url;
  };

  return { getOptimizedImageUrl, supportsWebP };
}

// Preload critical images
export function preloadImages(imageUrls) {
  if (typeof window === "undefined") return;

  imageUrls.forEach((url) => {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = url;
    document.head.appendChild(link);
  });
}

// Lazy load images with intersection observer
export function useLazyImage(src, options = {}) {
  const [imageSrc, setImageSrc] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setImageSrc(src);
        observer.disconnect();
      }
    }, options);

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => {
      if (imgRef.current) {
        observer.unobserve(imgRef.current);
      }
    };
  }, [src, options]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  return { imgRef, imageSrc, isLoaded, handleLoad };
}
