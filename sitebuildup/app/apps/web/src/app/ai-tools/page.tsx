// @ts-nocheck
'use client';

import { useState } from 'react';
import { 
  Bot, Brain, Sparkles, Zap, TrendingUp, FileText, BarChart3, 
  MessageSquare, Globe, Target, PenTool, Search, Eye, Lightbulb 
} from 'lucide-react';
import AIContentGenerator from '@/components/ai/AIContentGenerator';
import FloatingAIButton from '@/components/ai/FloatingAIButton';

export default function AIToolsPage() {
  const [activeTab, setActiveTab] = useState('content');

  const aiTools = {
    content: {
      title: 'Content Generation',
      icon: PenTool,
      description: 'Generate high-quality marketing content with AI',
      component: AIContentGenerator
    },
    analytics: {
      title: 'AI Analytics',
      icon: BarChart3,
      description: 'Get AI-powered insights from your data',
      component: AIAnalyticsDashboard
    },
    seo: {
      title: 'SEO Optimizer',
      icon: Search,
      description: 'Optimize your content for search engines',
      component: AISEOOptimizer
    },
    insights: {
      title: 'Business Insights',
      icon: Lightbulb,
      description: 'AI-driven business intelligence and recommendations',
      component: AIBusinessInsights
    }
  };

  const ActiveComponent = aiTools[activeTab].component;

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] py-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Brain size={40} className="text-white" />
          </div>
          
          <h1 className="text-5xl font-bold text-white mb-6">
            AI-Powered Tools
          </h1>
          
          <p className="text-white/70 text-xl max-w-3xl mx-auto leading-relaxed">
            Harness the power of artificial intelligence to streamline your business operations, 
            create compelling content, and gain valuable insights from your data.
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-linear-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl p-6 text-center">
            <Zap size={32} className="text-green-400 mx-auto mb-4" />
            <h3 className="text-white font-semibold mb-2">Lightning Fast</h3>
            <p className="text-white/70 text-sm">Generate content and insights in seconds, not hours</p>
          </div>
          
          <div className="bg-linear-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-xl p-6 text-center">
            <Target size={32} className="text-blue-400 mx-auto mb-4" />
            <h3 className="text-white font-semibold mb-2">Precision Targeting</h3>
            <p className="text-white/70 text-sm">AI algorithms trained on industry best practices</p>
          </div>
          
          <div className="bg-linear-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-xl p-6 text-center">
            <TrendingUp size={32} className="text-purple-400 mx-auto mb-4" />
            <h3 className="text-white font-semibold mb-2">Continuous Learning</h3>
            <p className="text-white/70 text-sm">Improves over time based on your feedback and results</p>
          </div>
        </div>

        {/* Tool Navigation */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {Object.entries(aiTools).map(([key, tool]) => {
            const IconComponent = tool.icon;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center space-x-3 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === key
                    ? 'bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-lg scale-105'
                    : 'bg-white/10 text-white/70 hover:bg-white/20 hover:scale-102'
                }`}
              >
                <IconComponent size={20} />
                <div className="text-left">
                  <div className="font-semibold">{tool.title}</div>
                  <div className="text-xs opacity-80">{tool.description}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Tool */}
        <div className="mb-12">
          <ActiveComponent />
        </div>

        {/* AI Capabilities Overview */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">
            Our AI Capabilities
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <FileText size={24} className="text-blue-400" />
              </div>
              <h3 className="text-white font-semibold mb-2">Content Creation</h3>
              <p className="text-white/60 text-sm">Blog posts, emails, social media, and landing pages</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <BarChart3 size={24} className="text-green-400" />
              </div>
              <h3 className="text-white font-semibold mb-2">Data Analysis</h3>
              <p className="text-white/60 text-sm">Pattern recognition and predictive insights</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Search size={24} className="text-purple-400" />
              </div>
              <h3 className="text-white font-semibold mb-2">SEO Optimization</h3>
              <p className="text-white/60 text-sm">Keyword research and content optimization</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Lightbulb size={24} className="text-yellow-400" />
              </div>
              <h3 className="text-white font-semibold mb-2">Business Intelligence</h3>
              <p className="text-white/60 text-sm">Strategic recommendations and insights</p>
            </div>
          </div>
        </div>

        {/* Success Stories */}
        <div className="bg-linear-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">
            What AI automation is for
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white/5 rounded-xl p-6">
              <div className="text-3xl font-bold text-green-400 mb-2">Drafts</div>
              <h3 className="text-white font-semibold mb-2">Content Production</h3>
              <p className="text-white/60 text-sm">
                Draft, summarise and repurpose content with AI — reviewed by a person before it ships
              </p>
            </div>
            
            <div className="bg-white/5 rounded-xl p-6">
              <div className="text-3xl font-bold text-blue-400 mb-2">Hours</div>
              <h3 className="text-white font-semibold mb-2">Time Back</h3>
              <p className="text-white/60 text-sm">
                Automate the repetitive marketing tasks so your week goes to the work only you can do
              </p>
            </div>
            
            <div className="bg-white/5 rounded-xl p-6">
              <div className="text-3xl font-bold text-purple-400 mb-2">Measured</div>
              <h3 className="text-white font-semibold mb-2">ROI, Proven Properly</h3>
              <p className="text-white/60 text-sm">
                We agree the metric and the baseline before we build, then report against it — no invented percentages
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-12">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Transform Your Business with AI?
          </h2>
          <p className="text-white/70 text-lg mb-8 max-w-2xl mx-auto">
            Get started with our AI tools today and experience the future of business automation
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200">
              Start Free Trial
            </button>
            <button className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200">
              Schedule AI Consultation
            </button>
          </div>
        </div>
      </div>

      {/* Floating AI Assistant */}
      <FloatingAIButton />
    </div>
  );
}

// Placeholder components for other AI tools
function AIAnalyticsDashboard() {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
      <div className="text-center">
        <BarChart3 size={64} className="text-blue-400 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-white mb-4">AI Analytics Dashboard</h3>
        <p className="text-white/70 mb-6">Coming soon - Advanced analytics with AI insights</p>
        <div className="bg-blue-500/20 border border-blue-500/30 rounded-xl p-6">
          <p className="text-white/80">
            Our AI Analytics tool will provide deep insights into your business data, 
            identifying trends, predicting outcomes, and recommending actionable strategies.
          </p>
        </div>
      </div>
    </div>
  );
}

function AISEOOptimizer() {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
      <div className="text-center">
        <Search size={64} className="text-green-400 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-white mb-4">AI SEO Optimizer</h3>
        <p className="text-white/70 mb-6">Coming soon - Intelligent SEO recommendations</p>
        <div className="bg-green-500/20 border border-green-500/30 rounded-xl p-6">
          <p className="text-white/80">
            Optimize your content for search engines with AI-powered keyword research, 
            content analysis, and competitor insights.
          </p>
        </div>
      </div>
    </div>
  );
}

function AIBusinessInsights() {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
      <div className="text-center">
        <Lightbulb size={64} className="text-yellow-400 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-white mb-4">AI Business Insights</h3>
        <p className="text-white/70 mb-6">Coming soon - Strategic business intelligence</p>
        <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-xl p-6">
          <p className="text-white/80">
            Get AI-driven recommendations for business growth, market opportunities, 
            and strategic decisions based on your data and industry trends.
          </p>
        </div>
      </div>
    </div>
  );
}