// @ts-nocheck
import { Suspense } from "react";
import LoadingCard from "./LoadingCard";

export default function LazyWrapper({ 
  children, 
  fallback,
  className = "" 
}) {
  return (
    <Suspense 
      fallback={
        fallback || (
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}>
            <LoadingCard />
            <LoadingCard />
            <LoadingCard />
            <LoadingCard />
          </div>
        )
      }
    >
      {children}
    </Suspense>
  );
}