// @ts-nocheck
// Font optimization utilities

export const fontPreloader = {
  // Preload critical fonts
  preloadCriticalFonts() {
    const criticalFonts = [
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
      'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap'
    ];

    criticalFonts.forEach(fontUrl => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'style';
      link.href = fontUrl;
      link.onload = function() {
        this.onload = null;
        this.rel = 'stylesheet';
      };
      document.head.appendChild(link);
    });
  },

  // Load fonts with fallbacks
  loadWithFallback(fontFamily, fallback = 'system-ui') {
    if (!document.fonts) return fallback;

    const font = new FontFace(fontFamily, `url(/fonts/${fontFamily.toLowerCase()}.woff2)`);
    
    font.load().then(() => {
      document.fonts.add(font);
      document.documentElement.style.setProperty('--font-family', fontFamily);
    }).catch(() => {
      console.warn(`Failed to load ${fontFamily}, using fallback`);
      document.documentElement.style.setProperty('--font-family', fallback);
    });

    return fallback; // Return fallback immediately
  },

  // Progressive font loading
  async loadProgressively() {
    const fontConfig = {
      // Load display fonts first (visible text)
      display: [
        { family: 'Inter', weight: '400', display: 'swap' },
        { family: 'Inter', weight: '600', display: 'swap' }
      ],
      // Load body fonts second
      body: [
        { family: 'Inter', weight: '400', display: 'swap' },
        { family: 'Inter', weight: '500', display: 'swap' }
      ],
      // Load decorative fonts last
      decorative: [
        { family: 'Poppins', weight: '700', display: 'swap' }
      ]
    };

    // Load display fonts immediately
    await this.loadFontGroup(fontConfig.display, 0);
    
    // Load body fonts after small delay
    setTimeout(() => this.loadFontGroup(fontConfig.body, 100), 100);
    
    // Load decorative fonts last
    setTimeout(() => this.loadFontGroup(fontConfig.decorative, 200), 500);
  },

  async loadFontGroup(fonts, delay = 0) {
    return new Promise(resolve => {
      setTimeout(async () => {
        const promises = fonts.map(font => this.loadSingleFont(font));
        await Promise.allSettled(promises);
        resolve();
      }, delay);
    });
  },

  loadSingleFont({ family, weight, display }) {
    return new Promise((resolve, reject) => {
      const font = new FontFace(
        family,
        `url(/fonts/${family.toLowerCase()}-${weight}.woff2) format('woff2'), 
         url(/fonts/${family.toLowerCase()}-${weight}.woff) format('woff')`,
        { weight, display }
      );

      font.load()
        .then(() => {
          document.fonts.add(font);
          resolve();
        })
        .catch(reject);
    });
  }
};

// Font performance monitoring
export const fontMetrics = {
  measureFontLoadTime() {
    if (!window.performance) return;

    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.name.includes('font')) {
          console.log(`Font loaded: ${entry.name} in ${entry.duration}ms`);
          
          // Send to analytics if load time is slow
          if (entry.duration > 1000) {
            this.reportSlowFont(entry.name, entry.duration);
          }
        }
      });
    });

    observer.observe({ entryTypes: ['resource'] });
  },

  reportSlowFont(fontName, duration) {
    // Report to analytics or monitoring service
    console.warn(`Slow font load detected: ${fontName} took ${duration}ms`);
    
    // You could send this to your analytics service
    if (window.gtag) {
      window.gtag('event', 'slow_font_load', {
        font_name: fontName,
        load_time: duration
      });
    }
  },

  // Check if font is loaded
  isFontLoaded(fontFamily) {
    return document.fonts.check(`1em ${fontFamily}`);
  },

  // Wait for font to load with timeout
  waitForFont(fontFamily, timeout = 3000) {
    return new Promise((resolve) => {
      if (this.isFontLoaded(fontFamily)) {
        resolve(true);
        return;
      }

      const timeoutId = setTimeout(() => {
        console.warn(`Font ${fontFamily} failed to load within ${timeout}ms`);
        resolve(false);
      }, timeout);

      document.fonts.ready.then(() => {
        if (this.isFontLoaded(fontFamily)) {
          clearTimeout(timeoutId);
          resolve(true);
        }
      });
    });
  }
};

// CSS optimization
export const cssOptimization = {
  // Minimize layout shifts by setting font metrics
  setFontMetrics() {
    const style = document.createElement('style');
    style.textContent = `
      /* Font metric adjustments to prevent layout shift */
      @font-face {
        font-family: 'Inter';
        font-display: swap;
        size-adjust: 100%;
        ascent-override: 90%;
        descent-override: 22%;
        line-gap-override: 0%;
      }
      
      /* System font stack as fallback */
      .font-system {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 
                     'Helvetica Neue', Arial, sans-serif;
      }
      
      /* Loading states */
      .font-loading {
        visibility: hidden;
      }
      
      .fonts-loaded .font-loading {
        visibility: visible;
      }
    `;
    document.head.appendChild(style);
  },

  // Critical CSS inlining
  inlineCriticalCSS() {
    const criticalCSS = `
      /* Critical above-the-fold styles */
      body { 
        font-family: -apple-system, BlinkMacSystemFont, sans-serif;
        margin: 0;
        background: #050510;
        color: white;
      }
      .hero { min-height: 100vh; }
      .loading { opacity: 0.7; pointer-events: none; }
    `;

    const style = document.createElement('style');
    style.textContent = criticalCSS;
    style.id = 'critical-css';
    document.head.insertBefore(style, document.head.firstChild);
  }
};

// Initialize font optimization
export function initFontOptimization() {
  // Set font metrics first to prevent layout shifts
  cssOptimization.setFontMetrics();
  cssOptimization.inlineCriticalCSS();
  
  // Start font loading
  fontPreloader.loadProgressively();
  
  // Monitor performance
  fontMetrics.measureFontLoadTime();
  
  // Mark when fonts are loaded
  document.fonts.ready.then(() => {
    document.documentElement.classList.add('fonts-loaded');
    console.log('All fonts loaded successfully');
  });
}