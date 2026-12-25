// @ts-nocheck
"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import PerformanceOptimizer from "@/components/performance/PerformanceOptimizer";
import GlobalSearch from "@/components/search/GlobalSearch";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { LocaleProvider } from "@/components/LocaleProvider";
import WhatsAppWidget from "@/components/WhatsAppWidget";

export default function ClientProviders({ children }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5,
            gcTime: 1000 * 60 * 30,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <PerformanceOptimizer />
        <Header />
        {children}
        <Footer />
        <GlobalSearch />
        <WhatsAppWidget />
      </LocaleProvider>
    </QueryClientProvider>
  );
}
