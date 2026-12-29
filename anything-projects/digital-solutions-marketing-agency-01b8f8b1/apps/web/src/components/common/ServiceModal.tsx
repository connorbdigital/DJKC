// @ts-nocheck
"use client";
import { useState } from 'react';
import { X, ArrowRight, CheckCircle, Clock, Users, Star } from 'lucide-react';

export default function ServiceModal({ service, isOpen, onClose }) {
  if (!isOpen || !service) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center">
              <service.icon size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{service.name}</h2>
              <p className="text-xl font-semibold text-[#9333EA]">{service.price}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={24} className="text-white/70" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Service Overview</h3>
            <p className="text-white/80 leading-relaxed">
              {service.detailedDescription || service.description}
            </p>
          </div>

          {/* Features Grid */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">What's Included</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {service.features.map((feature, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <CheckCircle size={20} className="text-green-400 mt-0.5 shrink-0" />
                  <span className="text-white/80">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Process/Timeline */}
          {service.process && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Clock size={20} className="mr-2" />
                Our Process
              </h3>
              <div className="space-y-3">
                {service.process.map((step, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center text-white text-sm font-semibold shrink-0">
                      {index + 1}
                    </div>
                    <span className="text-white/80">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Deliverables */}
          {service.deliverables && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Deliverables</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {service.deliverables.map((deliverable, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <Star size={16} className="text-yellow-400 mt-1 shrink-0" />
                    <span className="text-white/80 text-sm">{deliverable}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Ideal For */}
          {service.idealFor && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Users size={20} className="mr-2" />
                Perfect For
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {service.idealFor.map((target, index) => (
                  <div key={index} className="bg-white/5 rounded-lg p-3 border border-white/10">
                    <span className="text-white/80">{target}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline */}
          {service.timeline && (
            <div className="bg-linear-to-r from-[#9333EA]/10 to-[#4F46E5]/10 rounded-xl p-4 border border-[#9333EA]/20">
              <div className="flex items-center space-x-3">
                <Clock size={20} className="text-[#9333EA]" />
                <div>
                  <h4 className="font-semibold text-white">Estimated Timeline</h4>
                  <p className="text-white/80">{service.timeline}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/10 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="text-center sm:text-left">
            <p className="text-white/60 text-sm">Ready to get started?</p>
            <p className="text-white text-lg font-semibold">{service.price}</p>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => {
                document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
                onClose();
              }}
              className="px-6 py-3 bg-white/10 border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all duration-300"
            >
              Get Quote
            </button>
            <button
              onClick={() => {
                // Handle direct purchase
                const event = new CustomEvent('purchaseService', { detail: service });
                window.dispatchEvent(event);
                onClose();
              }}
              className="px-6 py-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-xl hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 flex items-center space-x-2"
            >
              <span>Purchase Now</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}