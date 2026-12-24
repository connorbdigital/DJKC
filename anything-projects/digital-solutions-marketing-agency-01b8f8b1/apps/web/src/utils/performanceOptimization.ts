// @ts-nocheck
// Advanced Performance Optimization Suite

// Image Optimization and Lazy Loading
export class ImageOptimizer {
  constructor() {
    this.observer = null;
    this.imageCache = new Map();
    this.initLazyLoading();
  }

  initLazyLoading() {
    if (!('IntersectionObserver' in window)) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.loadImage(entry.target);
            this.observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '50px 0px',
        threshold: 0.01
      }
    );
  }

  async loadImage(img) {
    const src = img.dataset.src;
    if (!src) return;

    try {
      // Check cache first
      if (this.imageCache.has(src)) {
        img.src = this.imageCache.get(src);
        img.classList.add('loaded');
        return;
      }

      // Preload image
      const imageLoader = new Image();
      imageLoader.onload = () => {
        img.src = src;
        img.classList.add('loaded');
        this.imageCache.set(src, src);
        
        // Add fade-in animation
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.3s ease';
        requestAnimationFrame(() => {
          img.style.opacity = '1';
        });
      };
      
      imageLoader.onerror = () => {
        img.classList.add('error');
        console.warn(`Failed to load image: ${src}`);
      };

      imageLoader.src = src;
    } catch (error) {
      console.error('Image loading error:', error);
    }
  }

  optimizeImage(src, options = {}) {
    const {
      width = 800,
      height = 600,
      quality = 80,
      format = 'webp'
    } = options;

    // Generate optimized image URL (would integrate with image CDN)
    return `${src}?w=${width}&h=${height}&q=${quality}&f=${format}`;
  }

  observeImage(img) {
    if (this.observer && img) {
      this.observer.observe(img);
    }
  }
}

// Code Splitting and Dynamic Loading
export class CodeSplitter {
  constructor() {
    this.loadedModules = new Set();
    this.loadingPromises = new Map();
  }

  async loadComponent(importFunc, componentName) {
    if (this.loadedModules.has(componentName)) {
      return this.loadingPromises.get(componentName);
    }

    if (!this.loadingPromises.has(componentName)) {
      const promise = this.dynamicImport(importFunc, componentName);
      this.loadingPromises.set(componentName, promise);
    }

    return this.loadingPromises.get(componentName);
  }

  async dynamicImport(importFunc, componentName) {
    try {
      const startTime = performance.now();
      const module = await importFunc();
      const loadTime = performance.now() - startTime;

      // Track loading performance
      this.trackLoadTime(componentName, loadTime);
      this.loadedModules.add(componentName);

      return module;
    } catch (error) {
      console.error(`Failed to load component ${componentName}:`, error);
      throw error;
    }
  }

  trackLoadTime(componentName, loadTime) {
    if (loadTime > 1000) {
      console.warn(`Slow component load: ${componentName} took ${loadTime.toFixed(2)}ms`);
    }

    // Send to analytics
    if (window.gtag) {
      window.gtag('event', 'component_load_time', {
        component_name: componentName,
        load_time: Math.round(loadTime)
      });
    }
  }

  preloadComponent(importFunc, componentName) {
    // Preload on idle
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => {
        this.loadComponent(importFunc, componentName);
      });
    } else {
      setTimeout(() => {
        this.loadComponent(importFunc, componentName);
      }, 100);
    }
  }
}

// Resource Preloading and Prefetching
export class ResourcePreloader {
  constructor() {
    this.preloadedResources = new Set();
    this.criticalResources = new Set();
  }

  preloadCriticalResources() {
    const criticalResources = [
      { href: '/api/analytics/overview', as: 'fetch', type: 'application/json' },
      { href: '/fonts/inter-var.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' },
      { href: '/images/hero-bg.webp', as: 'image' }
    ];

    criticalResources.forEach(resource => {
      this.preloadResource(resource.href, resource);
    });
  }

  preloadResource(href, options = {}) {
    if (this.preloadedResources.has(href)) return;

    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = href;
    
    if (options.as) link.as = options.as;
    if (options.type) link.type = options.type;
    if (options.crossorigin) link.crossOrigin = options.crossorigin;

    link.onload = () => {
      this.preloadedResources.add(href);
    };

    link.onerror = () => {
      console.warn(`Failed to preload resource: ${href}`);
    };

    document.head.appendChild(link);
  }

  prefetchPage(url) {
    if (this.preloadedResources.has(url)) return;

    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    
    document.head.appendChild(link);
    this.preloadedResources.add(url);
  }

  preconnectDomain(domain) {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = domain;
    link.crossOrigin = 'anonymous';
    
    document.head.appendChild(link);
  }

  setupIntelligentPrefetching() {
    // Prefetch on hover with delay
    let hoverTimeout;
    
    document.addEventListener('mouseover', (e) => {
      const link = e.target.closest('a[href]');
      if (!link || !link.href.startsWith(window.location.origin)) return;

      hoverTimeout = setTimeout(() => {
        this.prefetchPage(link.href);
      }, 100);
    });

    document.addEventListener('mouseout', () => {
      clearTimeout(hoverTimeout);
    });

    // Prefetch on viewport intersection
    this.setupViewportPrefetching();
  }

  setupViewportPrefetching() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const link = entry.target.querySelector('a[href]');
            if (link && link.href.startsWith(window.location.origin)) {
              this.prefetchPage(link.href);
            }
          }
        });
      },
      { rootMargin: '200px' }
    );

    // Observe sections that might contain important links
    document.querySelectorAll('section, .card, .service-item').forEach(el => {
      observer.observe(el);
    });
  }
}

// Memory Management
export class MemoryManager {
  constructor() {
    this.memoryUsage = [];
    this.startMonitoring();
  }

  startMonitoring() {
    if (!('memory' in performance)) return;

    setInterval(() => {
      this.checkMemoryUsage();
    }, 10000); // Check every 10 seconds
  }

  checkMemoryUsage() {
    const memory = performance.memory;
    const usage = {
      used: memory.usedJSHeapSize,
      total: memory.totalJSHeapSize,
      limit: memory.jsHeapSizeLimit,
      timestamp: Date.now()
    };

    this.memoryUsage.push(usage);
    
    // Keep only last 50 measurements
    if (this.memoryUsage.length > 50) {
      this.memoryUsage.shift();
    }

    // Alert if memory usage is high
    const usagePercent = (usage.used / usage.limit) * 100;
    if (usagePercent > 80) {
      console.warn(`High memory usage: ${usagePercent.toFixed(1)}%`);
      this.triggerCleanup();
    }
  }

  triggerCleanup() {
    // Clear caches
    if ('caches' in window) {
      caches.keys().then(names => {
        names.forEach(name => {
          if (name.includes('dynamic')) {
            caches.delete(name);
          }
        });
      });
    }

    // Clear image cache
    if (window.imageOptimizer) {
      window.imageOptimizer.imageCache.clear();
    }

    // Force garbage collection if available
    if (window.gc) {
      window.gc();
    }
  }

  getMemoryStats() {
    if (!this.memoryUsage.length) return null;

    const latest = this.memoryUsage[this.memoryUsage.length - 1];
    const usagePercent = (latest.used / latest.limit) * 100;

    return {
      current: latest,
      usagePercent,
      trend: this.calculateTrend(),
      history: this.memoryUsage.slice(-10)
    };
  }

  calculateTrend() {
    if (this.memoryUsage.length < 2) return 0;

    const recent = this.memoryUsage.slice(-5);
    const older = this.memoryUsage.slice(-10, -5);

    const recentAvg = recent.reduce((sum, m) => sum + m.used, 0) / recent.length;
    const olderAvg = older.reduce((sum, m) => sum + m.used, 0) / older.length;

    return recentAvg - olderAvg;
  }
}

// Bundle Optimization
export class BundleOptimizer {
  constructor() {
    this.moduleMap = new Map();
    this.loadTimes = new Map();
  }

  trackModuleLoad(moduleName, loadTime) {
    this.loadTimes.set(moduleName, loadTime);
    
    if (loadTime > 500) {
      console.warn(`Slow module: ${moduleName} took ${loadTime}ms`);
    }
  }

  async loadModuleWithFallback(primaryImport, fallbackImport, moduleName) {
    try {
      const startTime = performance.now();
      const module = await primaryImport();
      const loadTime = performance.now() - startTime;
      
      this.trackModuleLoad(moduleName, loadTime);
      return module;
    } catch (error) {
      console.warn(`Primary module failed, using fallback for ${moduleName}`);
      
      try {
        const startTime = performance.now();
        const module = await fallbackImport();
        const loadTime = performance.now() - startTime;
        
        this.trackModuleLoad(`${moduleName}-fallback`, loadTime);
        return module;
      } catch (fallbackError) {
        console.error(`Both primary and fallback failed for ${moduleName}`);
        throw fallbackError;
      }
    }
  }

  optimizeChunkLoading() {
    // Preload critical chunks
    const criticalChunks = [
      'vendors',
      'common',
      'pages/index'
    ];

    criticalChunks.forEach(chunk => {
      this.preloadChunk(chunk);
    });
  }

  preloadChunk(chunkName) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'script';
    link.href = `/chunks/${chunkName}.js`;
    
    document.head.appendChild(link);
  }

  getPerformanceReport() {
    const report = {
      totalModules: this.loadTimes.size,
      averageLoadTime: 0,
      slowModules: [],
      fastModules: []
    };

    if (this.loadTimes.size > 0) {
      const times = Array.from(this.loadTimes.values());
      report.averageLoadTime = times.reduce((a, b) => a + b, 0) / times.length;

      this.loadTimes.forEach((time, module) => {
        if (time > 500) {
          report.slowModules.push({ module, time });
        } else if (time < 100) {
          report.fastModules.push({ module, time });
        }
      });
    }

    return report;
  }
}

// Critical Resource Prioritization
export class ResourcePrioritizer {
  constructor() {
    this.priorities = {
      critical: [],
      high: [],
      medium: [],
      low: []
    };
  }

  setPriority(resource, priority = 'medium') {
    if (!this.priorities[priority]) {
      console.warn(`Invalid priority: ${priority}`);
      priority = 'medium';
    }

    this.priorities[priority].push(resource);
    this.applyPriority(resource, priority);
  }

  applyPriority(resource, priority) {
    const link = document.querySelector(`link[href="${resource}"]`) ||
                 document.querySelector(`script[src="${resource}"]`);

    if (!link) return;

    // Set fetch priority
    switch (priority) {
      case 'critical':
        link.fetchPriority = 'high';
        break;
      case 'high':
        link.fetchPriority = 'high';
        break;
      case 'medium':
        link.fetchPriority = 'auto';
        break;
      case 'low':
        link.fetchPriority = 'low';
        break;
    }
  }

  loadByPriority() {
    // Load critical resources immediately
    this.priorities.critical.forEach(resource => {
      this.loadResource(resource, { priority: 'high' });
    });

    // Load high priority on next tick
    setTimeout(() => {
      this.priorities.high.forEach(resource => {
        this.loadResource(resource, { priority: 'high' });
      });
    }, 0);

    // Load medium priority when idle
    this.whenIdle(() => {
      this.priorities.medium.forEach(resource => {
        this.loadResource(resource, { priority: 'auto' });
      });
    });

    // Load low priority last
    this.whenIdle(() => {
      setTimeout(() => {
        this.priorities.low.forEach(resource => {
          this.loadResource(resource, { priority: 'low' });
        });
      }, 1000);
    }, { timeout: 5000 });
  }

  loadResource(src, options = {}) {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    
    if (options.priority) {
      script.fetchPriority = options.priority;
    }

    document.head.appendChild(script);
  }

  whenIdle(callback, options = {}) {
    if ('requestIdleCallback' in window) {
      requestIdleCallback(callback, options);
    } else {
      setTimeout(callback, 0);
    }
  }
}

// Initialize all optimizations
export function initPerformanceOptimizations() {
  // Create global instances
  window.imageOptimizer = new ImageOptimizer();
  window.codeSplitter = new CodeSplitter();
  window.resourcePreloader = new ResourcePreloader();
  window.memoryManager = new MemoryManager();
  window.bundleOptimizer = new BundleOptimizer();
  window.resourcePrioritizer = new ResourcePrioritizer();

  // Setup critical resource loading
  window.resourcePrioritizer.setPriority('/fonts/inter-var.woff2', 'critical');
  window.resourcePrioritizer.setPriority('/api/analytics/overview', 'high');
  
  // Preload critical resources
  window.resourcePreloader.preloadCriticalResources();
  
  // Setup intelligent prefetching
  window.resourcePreloader.setupIntelligentPrefetching();
  
  // Optimize bundle loading
  window.bundleOptimizer.optimizeChunkLoading();

  console.log('🚀 Performance optimizations initialized');
}

// Performance monitoring
export function getPerformanceMetrics() {
  return {
    memory: window.memoryManager?.getMemoryStats(),
    bundle: window.bundleOptimizer?.getPerformanceReport(),
    timing: performance.timing,
    navigation: performance.navigation,
    resources: performance.getEntriesByType('resource').map(entry => ({
      name: entry.name,
      duration: entry.duration,
      size: entry.transferSize || entry.encodedBodySize
    }))
  };
}