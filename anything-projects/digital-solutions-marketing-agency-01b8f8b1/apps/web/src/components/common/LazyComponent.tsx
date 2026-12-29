// @ts-nocheck
"use client";

import { lazy, Suspense } from "react";

/**
 * Lazy load any component with a loading fallback
 * Usage: <LazyComponent loader={() => import('./MyComponent')} />
 */
export default function LazyComponent({
  loader,
  fallback = (
    <div className="min-h-[200px] flex items-center justify-center">
      <div className="animate-pulse">Loading...</div>
    </div>
  ),
  ...props
}) {
  const Component = lazy(loader);

  return (
    <Suspense fallback={fallback}>
      <Component {...props} />
    </Suspense>
  );
}

/**
 * Higher-order component to wrap any component with lazy loading
 * Usage: export default withLazyLoad(() => import('./MyComponent'));
 */
export function withLazyLoad(importFunc, fallback) {
  return function LazyLoadedComponent(props) {
    return <LazyComponent loader={importFunc} fallback={fallback} {...props} />;
  };
}
