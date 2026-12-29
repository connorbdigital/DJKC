// @ts-nocheck
"use client";
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus, ShoppingCart, Sparkles, CheckCircle, ArrowRight } from 'lucide-react';
import { serviceCategories } from './services/services.data';

export default function InteractiveServiceBuilder() {
  const [selectedServices, setSelectedServices] = useState([]);
  const [activeCategory, setActiveCategory] = useState('website-packages');
  const [showQuoteForm, setShowQuoteForm] = useState(false);

  // Calculate total price
  const totalPrice = useMemo(() => {
    return selectedServices.reduce((total, service) => {
      // Extract price from string like "£995" or "From £495"
      const priceMatch = service.price.match(/£([\d,]+)/);
      if (priceMatch) {
        return total + parseInt(priceMatch[1].replace(',', ''));
      }
      return total;
    }, 0);
  }, [selectedServices]);

  const addService = (service) => {
    if (!selectedServices.find(s => s.name === service.name)) {
      setSelectedServices([...selectedServices, service]);
    }
  };

  const removeService = (serviceName) => {
    setSelectedServices(selectedServices.filter(s => s.name !== serviceName));
  };

  const isServiceSelected = (serviceName) => {
    return selectedServices.some(s => s.name === serviceName);
  };

  const getDiscountPercentage = () => {
    if (selectedServices.length >= 3) return 15;
    if (selectedServices.length >= 2) return 10;
    return 0;
  };

  const discountAmount = Math.round(totalPrice * (getDiscountPercentage() / 100));
  const finalPrice = totalPrice - discountAmount;

  return (
    <div className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="w-8 h-8 text-[#9333EA] mr-3" />
            <h2 className="text-4xl md:text-5xl font-bold text-white">
              Build Your Perfect Package
            </h2>
          </div>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            Select the services you need and watch your custom quote build in real-time. 
            <span className="text-[#9333EA] font-semibold"> Get automatic discounts for multiple services!</span>
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Service Categories & Selection */}
          <div className="lg:col-span-2">
            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2 mb-8">
              {Object.entries(serviceCategories).map(([key, category]) => (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    activeCategory === key
                      ? 'bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white'
                      : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  <category.icon size={16} />
                  <span className="text-sm">{category.title}</span>
                </button>
              ))}
            </div>

            {/* Services Grid */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {serviceCategories[activeCategory]?.services.map((service, index) => {
                  const isSelected = isServiceSelected(service.name);
                  
                  return (
                    <motion.div
                      key={service.name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className={`relative backdrop-blur-xl border rounded-xl p-6 transition-all duration-300 cursor-pointer group ${
                        isSelected
                          ? 'bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border-[#9333EA]/50 shadow-lg shadow-[#9333EA]/20'
                          : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                      }`}
                      onClick={() => isSelected ? removeService(service.name) : addService(service)}
                    >
                      {/* Selection Indicator */}
                      <div className={`absolute top-4 right-4 w-6 h-6 rounded-full border-2 transition-all duration-200 ${
                        isSelected 
                          ? 'bg-[#9333EA] border-[#9333EA]' 
                          : 'border-white/30 group-hover:border-white/50'
                      }`}>
                        {isSelected && (
                          <CheckCircle className="w-6 h-6 text-white absolute -top-0.5 -left-0.5" />
                        )}
                      </div>

                      <div className="flex items-start space-x-4 mb-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-200 ${
                          isSelected 
                            ? 'bg-linear-to-r from-[#9333EA] to-[#4F46E5]' 
                            : 'bg-white/10 group-hover:bg-white/20'
                        }`}>
                          <service.icon size={20} className="text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-white mb-1">
                            {service.name}
                          </h3>
                          <p className="text-2xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                            {service.price}
                          </p>
                        </div>
                      </div>

                      <p className="text-white/70 text-sm mb-4 line-clamp-2">
                        {service.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white/50">
                          {service.features?.length || 0} features included
                        </span>
                        <div className={`flex items-center space-x-1 text-sm font-medium transition-colors duration-200 ${
                          isSelected ? 'text-[#9333EA]' : 'text-white/70 group-hover:text-white'
                        }`}>
                          {isSelected ? (
                            <>
                              <Minus size={16} />
                              <span>Remove</span>
                            </>
                          ) : (
                            <>
                              <Plus size={16} />
                              <span>Add</span>
                            </>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Quote Summary Sidebar */}
          <div className="lg:sticky lg:top-8 lg:h-fit">
            <motion.div
              className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center space-x-3 mb-6">
                <ShoppingCart className="w-6 h-6 text-[#9333EA]" />
                <h3 className="text-xl font-bold text-white">Your Package</h3>
              </div>

              {selectedServices.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingCart className="w-8 h-8 text-white/30" />
                  </div>
                  <p className="text-white/60 text-sm">
                    Select services to build your custom quote
                  </p>
                </div>
              ) : (
                <>
                  {/* Selected Services */}
                  <div className="space-y-3 mb-6">
                    <AnimatePresence>
                      {selectedServices.map((service) => (
                        <motion.div
                          key={service.name}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10"
                        >
                          <div className="flex-1">
                            <p className="text-white font-medium text-sm">
                              {service.name}
                            </p>
                            <p className="text-[#9333EA] text-sm font-semibold">
                              {service.price}
                            </p>
                          </div>
                          <button
                            onClick={() => removeService(service.name)}
                            className="w-6 h-6 bg-red-500/20 rounded-full flex items-center justify-center hover:bg-red-500/30 transition-colors"
                          >
                            <Minus size={14} className="text-red-400" />
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Pricing Breakdown */}
                  <div className="space-y-3 mb-6 p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex justify-between text-white/80">
                      <span>Subtotal:</span>
                      <span>£{totalPrice.toLocaleString()}</span>
                    </div>
                    
                    {getDiscountPercentage() > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex justify-between text-green-400"
                      >
                        <span className="flex items-center">
                          <Sparkles size={16} className="mr-1" />
                          Multi-service discount ({getDiscountPercentage()}%):
                        </span>
                        <span>-£{discountAmount.toLocaleString()}</span>
                      </motion.div>
                    )}
                    
                    <div className="border-t border-white/20 pt-3">
                      <div className="flex justify-between text-white font-bold text-lg">
                        <span>Total:</span>
                        <span className="text-[#9333EA]">£{finalPrice.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Discount Badge */}
                  {selectedServices.length >= 2 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-linear-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-lg p-3 mb-6"
                    >
                      <div className="flex items-center space-x-2">
                        <Sparkles className="w-5 h-5 text-green-400" />
                        <span className="text-green-400 font-medium text-sm">
                          {selectedServices.length >= 3 
                            ? "Maximum discount applied!" 
                            : "Add one more service for 15% off!"
                          }
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {/* CTA Button */}
                  <button
                    onClick={() => {
                      document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 px-6 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 flex items-center justify-center space-x-2 group"
                  >
                    <span>Get Your Custom Quote</span>
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>

                  <p className="text-white/60 text-xs text-center mt-3">
                    Free consultation • No commitment • 48hr response
                  </p>
                </>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}