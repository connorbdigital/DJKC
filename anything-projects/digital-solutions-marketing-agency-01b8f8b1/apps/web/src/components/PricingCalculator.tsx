// @ts-nocheck
"use client";
import React, { useState } from 'react';
import {
  Calculator,
  CheckCircle,
  Play,
  DollarSign,
  Zap,
  TrendingUp,
  Star
} from 'lucide-react';

export default function PricingCalculator({ services, title = "Project Pricing Calculator" }) {
  const [selectedService, setSelectedService] = useState(Object.keys(services)[0]);
  const [inputs, setInputs] = useState({
    complexity: 'basic',
    timeline: 'standard',
    features: [],
    integrations: 1,
    support: 'basic'
  });

  // Calculate price based on selections
  const calculatePrice = () => {
    const service = services[selectedService];
    if (!service) return 0;
    
    let price = service.basePrice;
    
    // Add feature costs
    inputs.features.forEach(feature => {
      const featureData = service.features?.find(f => f.name === feature);
      if (featureData) price += featureData.price;
    });
    
    // Apply multipliers
    if (service.complexity && inputs.complexity) {
      price *= service.complexity[inputs.complexity]?.multiplier || 1;
    }
    
    if (service.timeline && inputs.timeline) {
      price *= service.timeline[inputs.timeline]?.multiplier || 1;
    }
    
    if (service.support && inputs.support) {
      price *= service.support[inputs.support]?.multiplier || 1;
    }
    
    // Add integration costs
    if (inputs.integrations > 1) {
      price += (inputs.integrations - 1) * (service.integrationCost || 200);
    }
    
    return Math.round(price);
  };

  const handleFeatureToggle = (feature) => {
    setInputs(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  const currentService = services[selectedService];
  const estimatedPrice = calculatePrice();

  return (
    <section className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            {title.split(' ').slice(0, -1).join(' ')}
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              {title.split(' ').slice(-1)[0]}
            </span>
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            Get an instant estimate tailored to your specific requirements
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Service Selection */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Select Service</h3>
            <div className="space-y-3">
              {Object.entries(services).map(([key, service]) => (
                <button
                  key={key}
                  onClick={() => setSelectedService(key)}
                  className={`w-full p-4 rounded-lg font-semibold transition-all duration-200 text-left ${
                    selectedService === key
                      ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                      : "bg-white/10 text-white/80 hover:bg-white/20"
                  }`}
                >
                  <div className="font-semibold">{service.name}</div>
                  <div className="text-sm opacity-80">From £{service.basePrice.toLocaleString()}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Configuration */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Configure Options</h3>
            
            {/* Complexity */}
            {currentService.complexity && (
              <div className="mb-6">
                <label className="block text-white font-semibold mb-3">Project Complexity</label>
                <div className="space-y-2">
                  {Object.entries(currentService.complexity).map(([key, option]) => (
                    <label key={key} className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="complexity"
                        value={key}
                        checked={inputs.complexity === key}
                        onChange={(e) => setInputs(prev => ({ ...prev, complexity: e.target.value }))}
                        className="text-[#9333EA]"
                      />
                      <div>
                        <div className="text-white font-medium capitalize">{key}</div>
                        <div className="text-white/60 text-sm">{option.description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Timeline */}
            {currentService.timeline && (
              <div className="mb-6">
                <label className="block text-white font-semibold mb-3">Timeline</label>
                <div className="space-y-2">
                  {Object.entries(currentService.timeline).map(([key, option]) => (
                    <label key={key} className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="timeline"
                        value={key}
                        checked={inputs.timeline === key}
                        onChange={(e) => setInputs(prev => ({ ...prev, timeline: e.target.value }))}
                        className="text-[#9333EA]"
                      />
                      <div>
                        <div className="text-white font-medium capitalize">{key.replace('_', ' ')}</div>
                        <div className="text-white/60 text-sm">{option.description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Features */}
            {currentService.features && (
              <div className="mb-6">
                <label className="block text-white font-semibold mb-3">Additional Features</label>
                <div className="space-y-2">
                  {currentService.features.map((feature) => (
                    <label key={feature.name} className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={inputs.features.includes(feature.name)}
                          onChange={() => handleFeatureToggle(feature.name)}
                          className="text-[#9333EA]"
                        />
                        <span className="text-white/80 text-sm">{feature.name}</span>
                      </div>
                      <span className="text-[#9333EA] font-semibold text-sm">
                        {feature.price > 0 ? `+£${feature.price}` : 'Included'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Integrations */}
            <div className="mb-6">
              <label className="block text-white font-semibold mb-3">System Integrations</label>
              <input
                type="range"
                min="1"
                max="10"
                value={inputs.integrations}
                onChange={(e) => setInputs(prev => ({ ...prev, integrations: parseInt(e.target.value) }))}
                className="w-full"
              />
              <div className="flex justify-between text-white/60 text-sm mt-2">
                <span>1</span>
                <span>{inputs.integrations} integration{inputs.integrations !== 1 ? 's' : ''}</span>
                <span>10+</span>
              </div>
            </div>
          </div>

          {/* Price Summary */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Investment Summary</h3>
            
            <div className="text-center mb-6">
              <div className="text-4xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-2">
                £{estimatedPrice.toLocaleString()}
              </div>
              <div className="text-white/60 text-sm">Estimated Total Investment</div>
            </div>

            {/* ROI Indicators */}
            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/70">Time to ROI</span>
                <span className="text-green-400 font-semibold">3-6 months</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/70">Expected Efficiency Gain</span>
                <span className="text-green-400 font-semibold">40-60%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/70">Annual Cost Savings</span>
                <span className="text-green-400 font-semibold">£{(estimatedPrice * 1.5).toLocaleString()}+</span>
              </div>
            </div>

            {/* What's Included */}
            <div className="space-y-2 mb-6">
              <div className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">Complete development & setup</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">Training & documentation</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">3 months support included</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">Performance optimization</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 flex items-center justify-center space-x-2">
                <Calculator size={18} />
                <span>Get Detailed Quote</span>
              </button>
              <button className="w-full backdrop-blur-xl bg-white/10 border border-white/20 text-white py-3 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200 flex items-center justify-center space-x-2">
                <Play size={18} />
                <span>Book Consultation</span>
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="mt-6 pt-6 border-t border-white/20">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="flex items-center justify-center space-x-1 text-yellow-400 mb-1">
                    <Star size={12} className="fill-current" />
                    <Star size={12} className="fill-current" />
                    <Star size={12} className="fill-current" />
                    <Star size={12} className="fill-current" />
                    <Star size={12} className="fill-current" />
                  </div>
                  <div className="text-white/60 text-xs">5.0 Rating</div>
                </div>
                <div>
                  <div className="text-white font-semibold text-sm">98%</div>
                  <div className="text-white/60 text-xs">Satisfaction</div>
                </div>
                <div>
                  <div className="text-white font-semibold text-sm">500+</div>
                  <div className="text-white/60 text-xs">Projects</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}