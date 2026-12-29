// @ts-nocheck
// Advanced Caching and Data Optimization

// Intelligent Cache Manager
export class CacheManager {
  constructor() {
    this.caches = new Map();
    this.strategies = new Map();
    this.analytics = {
      hits: 0,
      misses: 0,
      size: 0,
    };
    this.initIndexedDB();
  }

  async initIndexedDB() {
    if (!("indexedDB" in window)) return;

    try {
      this.db = await this.openIndexedDB();
    } catch (error) {
      console.error("IndexedDB initialization failed:", error);
    }
  }

  openIndexedDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("ProWebServicesCache", 1);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Create object stores
        if (!db.objectStoreNames.contains("api-cache")) {
          const store = db.createObjectStore("api-cache", { keyPath: "key" });
          store.createIndex("timestamp", "timestamp");
          store.createIndex("expires", "expires");
        }

        if (!db.objectStoreNames.contains("user-data")) {
          db.createObjectStore("user-data", { keyPath: "id" });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Cache strategies
  setStrategy(key, strategy) {
    this.strategies.set(key, strategy);
  }

  async get(key, options = {}) {
    const strategy =
      this.strategies.get(key) || options.strategy || "memory-first";

    switch (strategy) {
      case "memory-first":
        return await this.getMemoryFirst(key, options);
      case "network-first":
        return await this.getNetworkFirst(key, options);
      case "cache-only":
        return await this.getCacheOnly(key);
      case "network-only":
        return await this.getNetworkOnly(key, options);
      case "stale-while-revalidate":
        return await this.getStaleWhileRevalidate(key, options);
      default:
        return await this.getMemoryFirst(key, options);
    }
  }

  async getMemoryFirst(key, options) {
    // Check memory cache first
    if (this.caches.has(key)) {
      const cached = this.caches.get(key);
      if (!this.isExpired(cached)) {
        this.analytics.hits++;
        return cached.data;
      }
    }

    // Check IndexedDB
    const dbData = await this.getFromIndexedDB(key);
    if (dbData && !this.isExpired(dbData)) {
      // Put back in memory
      this.caches.set(key, dbData);
      this.analytics.hits++;
      return dbData.data;
    }

    // Fetch from network
    if (options.fetchFunction) {
      this.analytics.misses++;
      const data = await options.fetchFunction();
      await this.set(key, data, options.ttl);
      return data;
    }

    return null;
  }

  async getNetworkFirst(key, options) {
    try {
      // Try network first
      if (options.fetchFunction) {
        const data = await options.fetchFunction();
        await this.set(key, data, options.ttl);
        return data;
      }
    } catch (error) {
      console.warn(`Network fetch failed for ${key}, trying cache`);
    }

    // Fallback to cache
    return await this.getCacheOnly(key);
  }

  async getCacheOnly(key) {
    if (this.caches.has(key)) {
      const cached = this.caches.get(key);
      if (!this.isExpired(cached)) {
        this.analytics.hits++;
        return cached.data;
      }
    }

    const dbData = await this.getFromIndexedDB(key);
    if (dbData && !this.isExpired(dbData)) {
      this.analytics.hits++;
      return dbData.data;
    }

    this.analytics.misses++;
    return null;
  }

  async getNetworkOnly(key, options) {
    if (options.fetchFunction) {
      const data = await options.fetchFunction();
      await this.set(key, data, options.ttl);
      return data;
    }
    return null;
  }

  async getStaleWhileRevalidate(key, options) {
    // Return stale data immediately
    let staleData = null;

    if (this.caches.has(key)) {
      staleData = this.caches.get(key).data;
    } else {
      const dbData = await this.getFromIndexedDB(key);
      if (dbData) {
        staleData = dbData.data;
        this.caches.set(key, dbData);
      }
    }

    // Revalidate in background
    if (options.fetchFunction) {
      this.revalidateInBackground(key, options);
    }

    return staleData;
  }

  async revalidateInBackground(key, options) {
    try {
      const data = await options.fetchFunction();
      await this.set(key, data, options.ttl);
    } catch (error) {
      console.warn(`Background revalidation failed for ${key}:`, error);
    }
  }

  async set(key, data, ttl = 3600000) {
    // Default 1 hour
    const cacheEntry = {
      key,
      data,
      timestamp: Date.now(),
      expires: Date.now() + ttl,
    };

    // Set in memory
    this.caches.set(key, cacheEntry);

    // Set in IndexedDB
    await this.setInIndexedDB(cacheEntry);

    this.analytics.size = this.caches.size;
  }

  async setInIndexedDB(entry) {
    if (!this.db) return;

    try {
      const transaction = this.db.transaction(["api-cache"], "readwrite");
      const store = transaction.objectStore("api-cache");
      await store.put(entry);
    } catch (error) {
      console.error("IndexedDB write failed:", error);
    }
  }

  async getFromIndexedDB(key) {
    if (!this.db) return null;

    try {
      const transaction = this.db.transaction(["api-cache"], "readonly");
      const store = transaction.objectStore("api-cache");
      const request = store.get(key);

      return new Promise((resolve) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
      });
    } catch (error) {
      console.error("IndexedDB read failed:", error);
      return null;
    }
  }

  isExpired(entry) {
    return Date.now() > entry.expires;
  }

  async invalidate(key) {
    this.caches.delete(key);

    if (this.db) {
      try {
        const transaction = this.db.transaction(["api-cache"], "readwrite");
        const store = transaction.objectStore("api-cache");
        await store.delete(key);
      } catch (error) {
        console.error("Cache invalidation failed:", error);
      }
    }
  }

  async clear() {
    this.caches.clear();

    if (this.db) {
      try {
        const transaction = this.db.transaction(["api-cache"], "readwrite");
        const store = transaction.objectStore("api-cache");
        await store.clear();
      } catch (error) {
        console.error("Cache clear failed:", error);
      }
    }

    this.analytics = { hits: 0, misses: 0, size: 0 };
  }

  getAnalytics() {
    const hitRate =
      this.analytics.hits + this.analytics.misses > 0
        ? (this.analytics.hits /
            (this.analytics.hits + this.analytics.misses)) *
          100
        : 0;

    return {
      ...this.analytics,
      hitRate: hitRate.toFixed(2) + "%",
    };
  }
}

// API Response Optimizer
export class APIResponseOptimizer {
  constructor() {
    this.responseCache = new CacheManager();
    this.pendingRequests = new Map();
    this.retryConfig = {
      maxRetries: 3,
      backoffMultiplier: 2,
      initialDelay: 1000,
    };
  }

  async optimizedFetch(url, options = {}) {
    const cacheKey = this.generateCacheKey(url, options);

    // Check for pending request to avoid duplicate calls
    if (this.pendingRequests.has(cacheKey)) {
      return await this.pendingRequests.get(cacheKey);
    }

    const fetchPromise = this.executeOptimizedFetch(url, options, cacheKey);
    this.pendingRequests.set(cacheKey, fetchPromise);

    try {
      const result = await fetchPromise;
      return result;
    } finally {
      this.pendingRequests.delete(cacheKey);
    }
  }

  async executeOptimizedFetch(url, options, cacheKey) {
    const cacheStrategy = options.cacheStrategy || "network-first";
    const cacheTTL = options.cacheTTL || 300000; // 5 minutes default

    // Set cache strategy
    this.responseCache.setStrategy(cacheKey, cacheStrategy);

    return await this.responseCache.get(cacheKey, {
      strategy: cacheStrategy,
      ttl: cacheTTL,
      fetchFunction: () => this.fetchWithRetry(url, options),
    });
  }

  async fetchWithRetry(url, options, attempt = 1) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(
        () => controller.abort(),
        options.timeout || 10000,
      );

      const response = await exportFetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      if (attempt < this.retryConfig.maxRetries && this.shouldRetry(error)) {
        const delay =
          this.retryConfig.initialDelay *
          Math.pow(this.retryConfig.backoffMultiplier, attempt - 1);
        console.warn(
          `Request failed, retrying in ${delay}ms (attempt ${attempt}/${this.retryConfig.maxRetries})`,
        );

        await this.delay(delay);
        return await this.fetchWithRetry(url, options, attempt + 1);
      }

      throw error;
    }
  }

  shouldRetry(error) {
    // Retry on network errors, timeouts, and 5xx status codes
    return (
      error.name === "TypeError" ||
      error.name === "AbortError" ||
      (error.message && error.message.includes("HTTP 5"))
    );
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  generateCacheKey(url, options) {
    const method = options.method || "GET";
    const body = options.body ? JSON.stringify(options.body) : "";
    return `${method}:${url}:${btoa(body)}`;
  }

  // Batch requests
  async batchRequests(requests) {
    const results = await Promise.allSettled(
      requests.map((request) =>
        this.optimizedFetch(request.url, request.options),
      ),
    );

    return results.map((result, index) => ({
      ...requests[index],
      success: result.status === "fulfilled",
      data: result.status === "fulfilled" ? result.value : null,
      error: result.status === "rejected" ? result.reason : null,
    }));
  }

  // Prefetch critical data
  async prefetchCriticalData() {
    const criticalEndpoints = [
      {
        url: "/api/analytics/overview",
        options: { cacheStrategy: "stale-while-revalidate" },
      },
      { url: "/api/projects", options: { cacheStrategy: "memory-first" } },
      {
        url: "/api/notifications",
        options: { cacheStrategy: "network-first" },
      },
    ];

    await Promise.allSettled(
      criticalEndpoints.map((endpoint) =>
        this.optimizedFetch(endpoint.url, endpoint.options),
      ),
    );
  }
}

// Database Query Optimizer
export class DatabaseQueryOptimizer {
  constructor() {
    this.queryCache = new Map();
    this.slowQueries = [];
    this.optimizationRules = new Map();
  }

  // Track slow queries
  trackQuery(query, duration, params = {}) {
    if (duration > 1000) {
      // Queries taking more than 1s
      this.slowQueries.push({
        query,
        duration,
        params,
        timestamp: Date.now(),
      });

      // Keep only last 100 slow queries
      if (this.slowQueries.length > 100) {
        this.slowQueries.shift();
      }

      console.warn(`Slow query detected: ${duration}ms`, { query, params });
    }
  }

  // Query optimization suggestions
  analyzeQuery(query) {
    const suggestions = [];

    // Check for missing WHERE clause on large tables
    if (
      query.includes("SELECT") &&
      !query.includes("WHERE") &&
      (query.includes("auth_users") ||
        query.includes("projects") ||
        query.includes("messages"))
    ) {
      suggestions.push({
        type: "missing_where",
        message: "Consider adding WHERE clause to limit results",
        severity: "warning",
      });
    }

    // Check for SELECT *
    if (query.includes("SELECT *")) {
      suggestions.push({
        type: "select_star",
        message: "Avoid SELECT *, specify only needed columns",
        severity: "info",
      });
    }

    // Check for missing LIMIT
    if (
      query.includes("SELECT") &&
      !query.includes("LIMIT") &&
      !query.includes("COUNT")
    ) {
      suggestions.push({
        type: "missing_limit",
        message: "Consider adding LIMIT to prevent large result sets",
        severity: "warning",
      });
    }

    // Check for N+1 queries pattern
    if (this.detectNPlusOnePattern(query)) {
      suggestions.push({
        type: "n_plus_one",
        message: "Potential N+1 query detected, consider using JOINs",
        severity: "critical",
      });
    }

    return suggestions;
  }

  detectNPlusOnePattern(query) {
    // Simple heuristic: multiple similar queries in short time
    const now = Date.now();
    const recentQueries = this.slowQueries.filter(
      (q) => now - q.timestamp < 1000,
    );

    const similarQueries = recentQueries.filter(
      (q) => this.querySimilarity(query, q.query) > 0.8,
    );

    return similarQueries.length > 3;
  }

  querySimilarity(query1, query2) {
    // Simple similarity check - could be enhanced with more sophisticated algorithms
    const normalize = (q) => q.replace(/\d+/g, "X").replace(/\s+/g, " ").trim();
    const norm1 = normalize(query1);
    const norm2 = normalize(query2);

    return norm1 === norm2 ? 1 : 0;
  }

  // Generate optimized query
  optimizeQuery(query, tableStats = {}) {
    let optimized = query;

    // Add index hints for large tables
    Object.entries(tableStats).forEach(([table, stats]) => {
      if (stats.rowCount > 10000 && optimized.includes(table)) {
        // Suggest appropriate indexes based on WHERE clauses
        const whereMatch = optimized.match(
          new RegExp(`WHERE\\s+([^\\s]+)`, "i"),
        );
        if (whereMatch) {
          console.info(`Consider adding index on ${table}.${whereMatch[1]}`);
        }
      }
    });

    // Optimize ORDER BY queries
    if (optimized.includes("ORDER BY") && !optimized.includes("LIMIT")) {
      optimized += " LIMIT 100"; // Add reasonable default limit
      console.info("Added LIMIT to ORDER BY query for better performance");
    }

    return optimized;
  }

  getPerformanceReport() {
    const now = Date.now();
    const recentSlowQueries = this.slowQueries.filter(
      (q) => now - q.timestamp < 3600000,
    ); // Last hour

    return {
      totalSlowQueries: this.slowQueries.length,
      recentSlowQueries: recentSlowQueries.length,
      averageSlowQueryTime:
        recentSlowQueries.length > 0
          ? recentSlowQueries.reduce((sum, q) => sum + q.duration, 0) /
            recentSlowQueries.length
          : 0,
      slowestQuery: this.slowQueries.reduce(
        (slowest, current) =>
          current.duration > (slowest?.duration || 0) ? current : slowest,
        null,
      ),
      recommendations: this.generateRecommendations(),
    };
  }

  generateRecommendations() {
    const recommendations = [];

    if (this.slowQueries.length > 10) {
      recommendations.push({
        type: "performance",
        message:
          "Multiple slow queries detected. Consider database optimization.",
        priority: "high",
      });
    }

    // Check for common patterns
    const selectStarQueries = this.slowQueries.filter((q) =>
      q.query.includes("SELECT *"),
    );
    if (selectStarQueries.length > 5) {
      recommendations.push({
        type: "query_optimization",
        message:
          "Multiple SELECT * queries found. Specify only needed columns.",
        priority: "medium",
      });
    }

    return recommendations;
  }
}

// Initialize cache optimization
export function initCacheOptimization() {
  window.cacheManager = new CacheManager();
  window.apiOptimizer = new APIResponseOptimizer();
  window.dbOptimizer = new DatabaseQueryOptimizer();

  // Setup cache strategies for common endpoints
  window.cacheManager.setStrategy(
    "/api/analytics/overview",
    "stale-while-revalidate",
  );
  window.cacheManager.setStrategy("/api/projects", "memory-first");
  window.cacheManager.setStrategy("/api/teams", "memory-first");
  window.cacheManager.setStrategy("/api/notifications", "network-first");

  // Prefetch critical data
  window.apiOptimizer.prefetchCriticalData();

  console.log("🗄️ Cache optimization initialized");
}

import { exportFetch as exportFetch } from "../lib/export-server-fetch";
