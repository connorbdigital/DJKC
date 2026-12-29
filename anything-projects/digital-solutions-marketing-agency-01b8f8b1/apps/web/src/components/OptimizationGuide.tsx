// @ts-nocheck
"use client";
import { useState } from 'react';
import { 
  Zap, Database, Image, Code, Wifi, Settings, CheckCircle, AlertTriangle, 
  TrendingUp, Clock, Users, Globe 
} from 'lucide-react';

export default function OptimizationGuide() {
  const [activeCategory, setActiveCategory] = useState('performance');

  const optimizationCategories = {
    performance: {
      title: 'Performance Optimization',
      icon: Zap,
      color: 'from-yellow-500 to-orange-500',
      tips: [
        {
          title: 'Lazy Load Images',
          description: 'Load images only when they enter the viewport to improve initial page load',
          implementation: 'Use our ImageOptimizer class with data-src attributes',
          impact: 'High',
          difficulty: 'Easy'
        },
        {
          title: 'Code Splitting',
          description: 'Split JavaScript bundles to load only what\'s needed',
          implementation: 'Use dynamic imports with React.lazy() for route-based splitting',
          impact: 'High',
          difficulty: 'Medium'
        },
        {
          title: 'Resource Preloading',
          description: 'Preload critical resources for faster subsequent loads',
          implementation: 'Use ResourcePreloader for fonts, critical APIs, and assets',
          impact: 'Medium',
          difficulty: 'Easy'
        },
        {
          title: 'Service Worker Caching',
          description: 'Cache resources with smart strategies for offline access',
          implementation: 'Configure cache strategies in service worker',
          impact: 'High',
          difficulty: 'Medium'
        }
      ]
    },
    database: {
      title: 'Database Optimization',
      icon: Database,
      color: 'from-blue-500 to-cyan-500',
      tips: [
        {
          title: 'Add Database Indexes',
          description: 'Create indexes on frequently queried columns',
          implementation: 'CREATE INDEX idx_table_column ON table_name(column_name)',
          impact: 'High',
          difficulty: 'Easy'
        },
        {
          title: 'Optimize Queries',
          description: 'Avoid N+1 queries and SELECT * statements',
          implementation: 'Use JOINs instead of multiple queries, specify needed columns',
          impact: 'High',
          difficulty: 'Medium'
        },
        {
          title: 'Connection Pooling',
          description: 'Reuse database connections efficiently',
          implementation: 'Configure connection pool with appropriate min/max connections',
          impact: 'Medium',
          difficulty: 'Easy'
        },
        {
          title: 'Query Caching',
          description: 'Cache frequently accessed query results',
          implementation: 'Use Redis or in-memory cache for stable data',
          impact: 'High',
          difficulty: 'Medium'
        }
      ]
    },
    images: {
      title: 'Image Optimization',
      icon: Image,
      color: 'from-green-500 to-emerald-500',
      tips: [
        {
          title: 'WebP Format',
          description: 'Use modern image formats for better compression',
          implementation: 'Convert images to WebP with fallbacks for older browsers',
          impact: 'High',
          difficulty: 'Easy'
        },
        {
          title: 'Responsive Images',
          description: 'Serve appropriate image sizes for different screen sizes',
          implementation: 'Use srcset and sizes attributes or picture element',
          impact: 'High',
          difficulty: 'Medium'
        },
        {
          title: 'Image CDN',
          description: 'Use CDN for global image delivery and automatic optimization',
          implementation: 'Configure CDN with automatic format selection and resizing',
          impact: 'High',
          difficulty: 'Medium'
        },
        {
          title: 'Progressive Loading',
          description: 'Show low-quality placeholder while high-quality image loads',
          implementation: 'Use blur-up technique with base64 encoded thumbnails',
          impact: 'Medium',
          difficulty: 'Medium'
        }
      ]
    },
    caching: {
      title: 'Caching Strategies',
      icon: Settings,
      color: 'from-purple-500 to-pink-500',
      tips: [
        {
          title: 'Browser Caching',
          description: 'Set appropriate cache headers for static assets',
          implementation: 'Configure Cache-Control headers with long expiration',
          impact: 'High',
          difficulty: 'Easy'
        },
        {
          title: 'API Response Caching',
          description: 'Cache API responses to reduce server load',
          implementation: 'Use stale-while-revalidate strategy for dynamic data',
          impact: 'High',
          difficulty: 'Medium'
        },
        {
          title: 'Memory Caching',
          description: 'Keep frequently accessed data in memory',
          implementation: 'Use Map or WeakMap for client-side caching',
          impact: 'Medium',
          difficulty: 'Easy'
        },
        {
          title: 'Edge Caching',
          description: 'Cache content at edge locations globally',
          implementation: 'Configure CDN edge caching rules',
          impact: 'High',
          difficulty: 'Hard'
        }
      ]
    }
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'High': return 'text-red-400 bg-red-500/20';
      case 'Medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'Low': return 'text-green-400 bg-green-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-400 bg-green-500/20';
      case 'Medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'Hard': return 'text-red-400 bg-red-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-4">
          Performance Optimization Guide
        </h2>
        <p className="text-white/70 text-lg">
          Comprehensive strategies to optimize your application's performance
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        {Object.entries(optimizationCategories).map(([key, category]) => {
          const IconComponent = category.icon;
          return (
            <button
              key={key}
              onClick={() => setActiveCategory(key)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                activeCategory === key
                  ? `bg-linear-to-r ${category.color} text-white shadow-lg`
                  : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              <IconComponent size={18} />
              <span>{category.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active Category Content */}
      {activeCategory && (
        <div className="space-y-6">
          {optimizationCategories[activeCategory].tips.map((tip, index) => (
            <div
              key={index}
              className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-xl font-semibold text-white">{tip.title}</h3>
                <div className="flex space-x-2">
                  <span className={`px-2 py-1 rounded-sm text-xs font-medium ${getImpactColor(tip.impact)}`}>
                    {tip.impact} Impact
                  </span>
                  <span className={`px-2 py-1 rounded-sm text-xs font-medium ${getDifficultyColor(tip.difficulty)}`}>
                    {tip.difficulty}
                  </span>
                </div>
              </div>
              
              <p className="text-white/70 mb-4 leading-relaxed">
                {tip.description}
              </p>
              
              <div className="bg-black/20 rounded-lg p-4 border border-white/10">
                <h4 className="text-white font-medium mb-2 flex items-center">
                  <Code size={16} className="mr-2 text-blue-400" />
                  Implementation
                </h4>
                <code className="text-blue-300 text-sm font-mono">
                  {tip.implementation}
                </code>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Stats */}
      <div className="mt-12 grid md:grid-cols-3 gap-6">
        <div className="bg-linear-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl p-6 text-center">
          <CheckCircle size={32} className="text-green-400 mx-auto mb-3" />
          <h3 className="text-white font-semibold mb-2">Optimizations Applied</h3>
          <p className="text-2xl font-bold text-green-400">12/16</p>
        </div>
        
        <div className="bg-linear-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-xl p-6 text-center">
          <TrendingUp size={32} className="text-blue-400 mx-auto mb-3" />
          <h3 className="text-white font-semibold mb-2">Performance Gain</h3>
          <p className="text-2xl font-bold text-blue-400">+45%</p>
        </div>
        
        <div className="bg-linear-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-xl p-6 text-center">
          <Clock size={32} className="text-purple-400 mx-auto mb-3" />
          <h3 className="text-white font-semibold mb-2">Load Time Reduced</h3>
          <p className="text-2xl font-bold text-purple-400">-2.3s</p>
        </div>
      </div>

      {/* Best Practices */}
      <div className="mt-12 bg-linear-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-xl p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <AlertTriangle size={24} className="mr-3 text-yellow-400" />
          Best Practices
        </h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="text-white font-medium">Performance</h4>
            <ul className="text-white/70 text-sm space-y-1">
              <li>• Monitor Core Web Vitals regularly</li>
              <li>• Implement progressive enhancement</li>
              <li>• Use performance budgets</li>
              <li>• Test on real devices and networks</li>
            </ul>
          </div>
          
          <div className="space-y-2">
            <h4 className="text-white font-medium">Implementation</h4>
            <ul className="text-white/70 text-sm space-y-1">
              <li>• Start with high-impact, easy wins</li>
              <li>• Measure before and after changes</li>
              <li>• Use automated performance testing</li>
              <li>• Consider mobile-first optimization</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}