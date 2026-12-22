// @ts-nocheck
'use client';

import { useState, useCallback, useRef } from 'react';
import { 
  Upload, Eye, Download, Copy, RefreshCw, Image as ImageIcon, 
  Sparkles, Zap, Camera, FileImage, AlertCircle 
} from 'lucide-react';
import useHandleStreamResponse from "@/utils/useHandleStreamResponse";

export default function AIImageAnalyzer() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [analysis, setAnalysis] = useState('');
  const [streamingAnalysis, setStreamingAnalysis] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [analysisType, setAnalysisType] = useState('general');
  const fileInputRef = useRef(null);

  const analysisTypes = {
    general: {
      title: 'General Analysis',
      prompt: 'Provide a comprehensive analysis of this image including objects, people, scene, colors, composition, and any notable details.'
    },
    marketing: {
      title: 'Marketing Analysis',
      prompt: 'Analyze this image from a marketing perspective. Consider visual appeal, target audience, brand messaging potential, emotional impact, and suggestions for marketing use.'
    },
    accessibility: {
      title: 'Accessibility Analysis',
      prompt: 'Analyze this image for accessibility. Provide detailed alt text, describe color contrasts, identify any text present, and suggest improvements for visually impaired users.'
    },
    seo: {
      title: 'SEO Analysis',
      prompt: 'Analyze this image for SEO purposes. Suggest relevant keywords, optimal alt text, caption ideas, and how this image could support content marketing goals.'
    },
    design: {
      title: 'Design Analysis',
      prompt: 'Analyze this image from a design perspective. Comment on composition, color theory, typography (if any), visual hierarchy, and overall aesthetic appeal.'
    }
  };

  const handleFinish = useCallback((analysisText) => {
    setAnalysis(analysisText);
    setStreamingAnalysis('');
    setIsLoading(false);
  }, []);

  const handleStreamResponse = useHandleStreamResponse({ 
    onChunk: setStreamingAnalysis, 
    onFinish: handleFinish 
  });

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
      
      // Clear previous analysis
      setAnalysis('');
      setStreamingAnalysis('');
    }
  };

  const analyzeImage = async () => {
    if (!selectedImage || isLoading) return;

    setIsLoading(true);
    setAnalysis('');
    setStreamingAnalysis('');

    try {
      // Convert image to base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Image = e.target.result;
        
        const messages = [
          {
            role: 'system',
            content: `You are an expert image analyst with deep knowledge in visual design, marketing, accessibility, and SEO. Provide detailed, actionable insights based on the analysis type requested.`
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: analysisTypes[analysisType].prompt
              },
              {
                type: 'image_url',
                image_url: {
                  url: base64Image
                }
              }
            ]
          }
        ];

        const response = await fetch("/integrations/gpt-vision/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages,
            stream: true,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to analyze image');
        }

        handleStreamResponse(response);
      };
      
      reader.readAsDataURL(selectedImage);
    } catch (error) {
      console.error('Image Analysis Error:', error);
      setAnalysis('Sorry, there was an error analyzing the image. Please try again with a different image or check your connection.');
      setIsLoading(false);
    }
  };

  const copyAnalysis = () => {
    navigator.clipboard.writeText(analysis);
  };

  const downloadAnalysis = () => {
    const blob = new Blob([analysis], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `image-analysis-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setAnalysis('');
    setStreamingAnalysis('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Eye size={32} className="text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">
          AI Image Analyzer
        </h2>
        <p className="text-white/70 text-lg">
          Get detailed AI-powered insights about your images
        </p>
      </div>

      {/* Analysis Type Selector */}
      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        {Object.entries(analysisTypes).map(([key, type]) => (
          <button
            key={key}
            onClick={() => setAnalysisType(key)}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
              analysisType === key
                ? 'bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-lg'
                : 'bg-white/10 text-white/70 hover:bg-white/20'
            }`}
          >
            {type.title}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Image Upload Section */}
        <div className="space-y-6">
          <div>
            <label className="block text-white font-medium mb-3">
              Upload Image
            </label>
            
            {!imagePreview ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-white/30 rounded-xl p-12 text-center cursor-pointer hover:border-[#9333EA] hover:bg-white/5 transition-all duration-200"
              >
                <Upload size={48} className="text-white/50 mx-auto mb-4" />
                <p className="text-white/70 mb-2">Click to upload an image</p>
                <p className="text-white/50 text-sm">Supports JPG, PNG, GIF, WebP</p>
              </div>
            ) : (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full max-h-80 object-contain rounded-xl bg-black/20"
                />
                <button
                  onClick={clearImage}
                  className="absolute top-2 right-2 p-2 bg-red-500/80 hover:bg-red-500 rounded-lg text-white transition-colors"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          {/* Image Info */}
          {selectedImage && (
            <div className="bg-white/5 rounded-xl p-4">
              <h4 className="text-white font-medium mb-2">Image Details</h4>
              <div className="space-y-1 text-sm text-white/70">
                <p>Name: {selectedImage.name}</p>
                <p>Size: {(selectedImage.size / 1024 / 1024).toFixed(2)} MB</p>
                <p>Type: {selectedImage.type}</p>
              </div>
            </div>
          )}

          <button
            onClick={analyzeImage}
            disabled={!selectedImage || isLoading}
            className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-4 rounded-xl font-medium hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <RefreshCw size={20} className="animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Sparkles size={20} />
                <span>Analyze Image</span>
              </>
            )}
          </button>
        </div>

        {/* Analysis Results Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="block text-white font-medium">
              Analysis Results
            </label>
            {(analysis || streamingAnalysis) && (
              <div className="flex space-x-2">
                <button
                  onClick={copyAnalysis}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                  title="Copy analysis"
                >
                  <Copy size={16} className="text-white/70" />
                </button>
                <button
                  onClick={downloadAnalysis}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                  title="Download analysis"
                >
                  <Download size={16} className="text-white/70" />
                </button>
              </div>
            )}
          </div>

          <div className="h-96 bg-white/5 border border-white/10 rounded-xl p-4 overflow-y-auto">
            {(analysis || streamingAnalysis) ? (
              <div className="text-white whitespace-pre-wrap leading-relaxed">
                {analysis}
                {streamingAnalysis && (
                  <span>
                    {streamingAnalysis}
                    <span className="animate-pulse">|</span>
                  </span>
                )}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-white/40">
                <div className="text-center">
                  <Eye size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Upload an image and click "Analyze" to get AI insights</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Feature Highlights */}
      <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-linear-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl p-4 text-center">
          <ImageIcon size={24} className="text-blue-400 mx-auto mb-2" />
          <h4 className="text-white font-medium text-sm">Object Detection</h4>
          <p className="text-white/60 text-xs">Identify objects and people</p>
        </div>
        
        <div className="bg-linear-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl p-4 text-center">
          <Zap size={24} className="text-green-400 mx-auto mb-2" />
          <h4 className="text-white font-medium text-sm">Marketing Insights</h4>
          <p className="text-white/60 text-xs">Brand and audience analysis</p>
        </div>
        
        <div className="bg-linear-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl p-4 text-center">
          <AlertCircle size={24} className="text-purple-400 mx-auto mb-2" />
          <h4 className="text-white font-medium text-sm">Accessibility</h4>
          <p className="text-white/60 text-xs">Alt text and compliance</p>
        </div>
        
        <div className="bg-linear-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-xl p-4 text-center">
          <Camera size={24} className="text-yellow-400 mx-auto mb-2" />
          <h4 className="text-white font-medium text-sm">Design Analysis</h4>
          <p className="text-white/60 text-xs">Composition and aesthetics</p>
        </div>
      </div>
    </div>
  );
}