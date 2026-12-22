// @ts-nocheck
'use client';

import { useState, useCallback } from 'react';
import { 
  FileText, Copy, Download, RefreshCw, Sparkles, PenTool, 
  Mail, Globe, MessageSquare, Zap, Target 
} from 'lucide-react';
import useHandleStreamResponse from "@/utils/useHandleStreamResponse";

export default function AIContentGenerator() {
  const [activeType, setActiveType] = useState('blog');
  const [prompt, setPrompt] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState({
    tone: 'professional',
    length: 'medium',
    audience: 'general'
  });

  const contentTypes = {
    blog: {
      title: 'Blog Posts',
      icon: FileText,
      placeholder: 'Write a blog post about the benefits of AI automation for small businesses',
      systemPrompt: 'You are an expert content writer specializing in creating engaging, SEO-optimized blog posts for businesses.'
    },
    email: {
      title: 'Email Marketing',
      icon: Mail,
      placeholder: 'Create an email campaign for our new web development service',
      systemPrompt: 'You are an expert email marketing specialist creating compelling email campaigns that drive conversions.'
    },
    social: {
      title: 'Social Media',
      icon: MessageSquare,
      placeholder: 'Write engaging social media posts for our latest project launch',
      systemPrompt: 'You are a social media expert creating viral, engaging content that drives engagement and brand awareness.'
    },
    landing: {
      title: 'Landing Pages',
      icon: Globe,
      placeholder: 'Create copy for a landing page selling mobile app development services',
      systemPrompt: 'You are a conversion copywriter specializing in high-converting landing page copy that drives sales.'
    },
    ads: {
      title: 'Ad Copy',
      icon: Target,
      placeholder: 'Write Google Ads copy for our digital marketing services',
      systemPrompt: 'You are a performance marketing expert creating ad copy that maximizes click-through rates and conversions.'
    }
  };

  const handleFinish = useCallback((content) => {
    setGeneratedContent(content);
    setStreamingContent('');
    setIsLoading(false);
  }, []);

  const handleStreamResponse = useHandleStreamResponse({ 
    onChunk: setStreamingContent, 
    onFinish: handleFinish 
  });

  const generateContent = async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setGeneratedContent('');
    setStreamingContent('');

    try {
      const currentType = contentTypes[activeType];
      const messages = [
        {
          role: 'system',
          content: `${currentType.systemPrompt}

Writing Guidelines:
- Tone: ${settings.tone}
- Length: ${settings.length}
- Target Audience: ${settings.audience}
- Include relevant keywords naturally
- Use compelling headlines and subheadings
- Focus on benefits over features
- Include clear calls-to-action
- Make it scannable with bullet points and short paragraphs

Company Context: Pro Web Services - A digital solutions company specializing in web development, mobile apps, AI automation, and digital marketing.`
        },
        {
          role: 'user',
          content: prompt
        }
      ];

      const response = await fetch("/integrations/chat-gpt/conversationgpt4", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate content');
      }

      handleStreamResponse(response);
    } catch (error) {
      console.error('Content Generation Error:', error);
      setGeneratedContent('Sorry, there was an error generating content. Please try again.');
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedContent);
  };

  const downloadContent = () => {
    const blob = new Blob([generatedContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeType}-content-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentType = contentTypes[activeType];
  const IconComponent = currentType.icon;

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl flex items-center justify-center mx-auto mb-4">
          <PenTool size={32} className="text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">
          AI Content Generator
        </h2>
        <p className="text-white/70 text-lg">
          Create professional marketing content with AI assistance
        </p>
      </div>

      {/* Content Type Selector */}
      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        {Object.entries(contentTypes).map(([key, type]) => {
          const TypeIcon = type.icon;
          return (
            <button
              key={key}
              onClick={() => setActiveType(key)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                activeType === key
                  ? 'bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-lg'
                  : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              <TypeIcon size={18} />
              <span>{type.title}</span>
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <div>
            <label className="block text-white font-medium mb-3">
              <IconComponent size={20} className="inline mr-2" />
              Content Brief
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={currentType.placeholder}
              rows={6}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:border-[#9333EA] focus:ring-1 focus:ring-[#9333EA] resize-none"
            />
          </div>

          {/* Settings */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-white/70 text-sm mb-2">Tone</label>
              <select
                value={settings.tone}
                onChange={(e) => setSettings({...settings, tone: e.target.value})}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-hidden focus:border-[#9333EA]"
              >
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="friendly">Friendly</option>
                <option value="authoritative">Authoritative</option>
                <option value="conversational">Conversational</option>
              </select>
            </div>

            <div>
              <label className="block text-white/70 text-sm mb-2">Length</label>
              <select
                value={settings.length}
                onChange={(e) => setSettings({...settings, length: e.target.value})}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-hidden focus:border-[#9333EA]"
              >
                <option value="short">Short</option>
                <option value="medium">Medium</option>
                <option value="long">Long</option>
              </select>
            </div>

            <div>
              <label className="block text-white/70 text-sm mb-2">Audience</label>
              <select
                value={settings.audience}
                onChange={(e) => setSettings({...settings, audience: e.target.value})}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-hidden focus:border-[#9333EA]"
              >
                <option value="general">General</option>
                <option value="business">Business</option>
                <option value="technical">Technical</option>
                <option value="consumer">Consumer</option>
              </select>
            </div>
          </div>

          <button
            onClick={generateContent}
            disabled={!prompt.trim() || isLoading}
            className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-4 rounded-xl font-medium hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <RefreshCw size={20} className="animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles size={20} />
                <span>Generate Content</span>
              </>
            )}
          </button>
        </div>

        {/* Output Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="block text-white font-medium">
              Generated Content
            </label>
            {(generatedContent || streamingContent) && (
              <div className="flex space-x-2">
                <button
                  onClick={copyToClipboard}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                  title="Copy to clipboard"
                >
                  <Copy size={16} className="text-white/70" />
                </button>
                <button
                  onClick={downloadContent}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                  title="Download as file"
                >
                  <Download size={16} className="text-white/70" />
                </button>
              </div>
            )}
          </div>

          <div className="h-80 bg-white/5 border border-white/10 rounded-xl p-4 overflow-y-auto">
            {(generatedContent || streamingContent) ? (
              <div className="text-white whitespace-pre-wrap leading-relaxed">
                {generatedContent}
                {streamingContent && (
                  <span>
                    {streamingContent}
                    <span className="animate-pulse">|</span>
                  </span>
                )}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-white/40">
                <div className="text-center">
                  <FileText size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Generated content will appear here</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Templates */}
      <div className="mt-8 p-6 bg-linear-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl">
        <h3 className="text-white font-semibold mb-4 flex items-center">
          <Zap size={20} className="mr-2 text-blue-400" />
          Quick Templates
        </h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            'Benefits of AI automation for businesses',
            'Why choose professional web development',
            'Mobile app vs web app comparison',
            'SEO best practices for 2024',
            'Digital transformation success stories',
            'ROI of business automation'
          ].map((template, index) => (
            <button
              key={index}
              onClick={() => setPrompt(template)}
              className="text-left p-3 bg-white/5 hover:bg-white/10 rounded-lg text-white/80 text-sm transition-colors"
            >
              {template}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}