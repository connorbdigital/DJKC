// @ts-nocheck
import { Suspense, lazy } from 'react';
import LoadingCard from './LoadingCard';

// Code splitting utility for heavy components
export const createLazyComponent = (importFunc, fallback) => {
  const LazyComponent = lazy(importFunc);
  
  return function WrappedComponent(props) {
    return (
      <Suspense fallback={fallback || <ComponentLoader />}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
};

// Default loading component for split components
function ComponentLoader() {
  return (
    <div className="w-full h-64 bg-gray-100 rounded-lg animate-pulse flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-gray-300 border-t-purple-600 rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-gray-500 text-sm">Loading component...</p>
      </div>
    </div>
  );
}

// Specific loaders for different page types
export function DashboardLoader() {
  return (
    <div className="space-y-6">
      <div className="h-8 bg-gray-200 rounded-sm w-1/3 animate-pulse"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <LoadingCard />
        <LoadingCard />
        <LoadingCard />
        <LoadingCard />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64 bg-gray-200 rounded-lg animate-pulse"></div>
        <div className="h-64 bg-gray-200 rounded-lg animate-pulse"></div>
      </div>
    </div>
  );
}

export function ProjectLoader() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="h-8 bg-gray-200 rounded-sm w-1/4 animate-pulse"></div>
        <div className="h-10 bg-gray-200 rounded-sm w-32 animate-pulse"></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="space-y-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-16 bg-gray-200 rounded-sm animate-pulse"></div>
          ))}
        </div>
        <div className="lg:col-span-3">
          <div className="h-96 bg-gray-200 rounded-lg animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}

export default ComponentLoader;