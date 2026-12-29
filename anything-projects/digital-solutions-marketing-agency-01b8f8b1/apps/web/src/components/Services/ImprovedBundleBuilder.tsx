// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { expandedServices } from "@/data/expandedServices";
import {
  Package,
  Plus,
  Minus,
  Sparkles,
  ShoppingCart,
  X,
  Check,
  TrendingUp,
  ArrowRight,
  GripVertical,
} from "lucide-react";

export default function ImprovedBundleBuilder() {
  const [selectedServices, setSelectedServices] = useState([]);
  const [bundleDiscount, setBundleDiscount] = useState(0);
  const [total, setTotal] = useState(0);
  const [draggedItem, setDraggedItem] = useState(null);

  // Calculate total and discount
  useEffect(() => {
    const baseTotal = selectedServices.reduce(
      (sum, s) => sum + s.startingPrice,
      0,
    );

    let discount = 0;
    if (selectedServices.length >= 2) discount = 10;
    if (selectedServices.length >= 3) discount = 15;
    if (selectedServices.length >= 4) discount = 20;
    if (selectedServices.length >= 5) discount = 25;

    setBundleDiscount(discount);
    setTotal(baseTotal * (1 - discount / 100));
  }, [selectedServices]);

  const addService = (service) => {
    if (!selectedServices.find((s) => s.id === service.id)) {
      setSelectedServices([...selectedServices, service]);
    }
  };

  const removeService = (serviceId) => {
    setSelectedServices(selectedServices.filter((s) => s.id !== serviceId));
  };

  const handleDragStart = (e, index) => {
    setDraggedItem(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedItem === null || draggedItem === index) return;

    const items = [...selectedServices];
    const draggedItemContent = items[draggedItem];

    items.splice(draggedItem, 1);
    items.splice(index, 0, draggedItemContent);

    setDraggedItem(index);
    setSelectedServices(items);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const proceedToCheckout = () => {
    // Build checkout data
    const bundleData = {
      services: selectedServices.map((s) => ({
        id: s.id,
        name: s.name,
        price: s.startingPrice,
      })),
      discount: bundleDiscount,
      total: total,
    };

    // Store in localStorage for checkout
    localStorage.setItem("bundleCheckout", JSON.stringify(bundleData));

    // Redirect to checkout
    window.location.href = `/services?bundle=true`;
  };

  return (
    <div className="py-16 px-4 sm:px-6 bg-linear-to-br from-[#0a0a1e] via-[#1a1a3e] to-[#0a0a1e] relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJtIDYwIDAgTCAwIDAgMCA2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTMzM0VBIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
            <Package size={16} className="text-[#9333EA]" />
            <span className="text-white font-semibold text-sm">
              Bundle Builder
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Build Your Perfect{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
              Package
            </span>
          </h2>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Mix and match services to create your custom bundle. Save up to 25%
            when you bundle!
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Services Selection */}
          <div className="lg:col-span-2">
            <div className="grid sm:grid-cols-2 gap-4">
              {expandedServices.map((service) => {
                const isSelected = selectedServices.find(
                  (s) => s.id === service.id,
                );

                return (
                  <div
                    key={service.id}
                    className={`relative bg-white/5 border-2 rounded-xl p-4 transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#9333EA] bg-[#9333EA]/10"
                        : "border-white/10 hover:border-[#9333EA]/50"
                    }`}
                    onClick={() =>
                      isSelected
                        ? removeService(service.id)
                        : addService(service)
                    }
                  >
                    {isSelected && (
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-[#9333EA] rounded-full flex items-center justify-center">
                        <Check size={14} className="text-white" />
                      </div>
                    )}

                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? "bg-[#9333EA]"
                            : "bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20"
                        }`}
                      >
                        <Package
                          size={20}
                          className={
                            isSelected ? "text-white" : "text-[#9333EA]"
                          }
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-bold text-sm mb-1">
                          {service.name}
                        </h3>
                        <p className="text-white/60 text-xs mb-2 line-clamp-2">
                          {service.tagline}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-white font-bold">
                            £{service.startingPrice.toLocaleString()}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              isSelected
                                ? removeService(service.id)
                                : addService(service);
                            }}
                            className={`p-1 rounded-sm transition-all ${
                              isSelected
                                ? "bg-red-500 hover:bg-red-600"
                                : "bg-[#9333EA] hover:bg-[#7928CA]"
                            }`}
                          >
                            {isSelected ? (
                              <Minus size={14} className="text-white" />
                            ) : (
                              <Plus size={14} className="text-white" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bundle Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-4">
              <div className="bg-linear-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6">
                <h3 className="text-white font-black text-xl mb-4 flex items-center gap-2">
                  <ShoppingCart size={20} />
                  Your Bundle
                </h3>

                {selectedServices.length === 0 ? (
                  <div className="text-center py-8">
                    <Package size={48} className="text-white/20 mx-auto mb-3" />
                    <p className="text-white/50 text-sm">
                      Select services to build your bundle
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Selected Services - Draggable */}
                    <div className="space-y-2 mb-6 max-h-96 overflow-y-auto">
                      {selectedServices.map((service, index) => (
                        <div
                          key={service.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, index)}
                          onDragOver={(e) => handleDragOver(e, index)}
                          onDragEnd={handleDragEnd}
                          className={`flex items-center gap-3 bg-white/5 border border-white/10 rounded-lg p-3 cursor-move transition-all ${
                            draggedItem === index ? "opacity-50 scale-95" : ""
                          }`}
                        >
                          <GripVertical
                            size={16}
                            className="text-white/40 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-white text-sm font-semibold truncate">
                              {service.name}
                            </div>
                            <div className="text-white/60 text-xs">
                              £{service.startingPrice.toLocaleString()}
                            </div>
                          </div>
                          <button
                            onClick={() => removeService(service.id)}
                            className="text-white/40 hover:text-red-400 transition-colors shrink-0"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Discount Badge */}
                    {bundleDiscount > 0 && (
                      <div className="bg-linear-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-lg p-3 mb-4">
                        <div className="flex items-center gap-2">
                          <Sparkles size={16} className="text-green-400" />
                          <span className="text-green-400 font-bold text-sm">
                            {bundleDiscount}% Bundle Discount!
                          </span>
                        </div>
                        <p className="text-green-300/70 text-xs mt-1">
                          You're saving £
                          {(
                            selectedServices.reduce(
                              (sum, s) => sum + s.startingPrice,
                              0,
                            ) - total
                          ).toLocaleString()}
                        </p>
                      </div>
                    )}

                    {/* Pricing Breakdown */}
                    <div className="border-t border-white/10 pt-4 space-y-2 mb-4">
                      <div className="flex justify-between text-white/70 text-sm">
                        <span>Subtotal</span>
                        <span>
                          £
                          {selectedServices
                            .reduce((sum, s) => sum + s.startingPrice, 0)
                            .toLocaleString()}
                        </span>
                      </div>
                      {bundleDiscount > 0 && (
                        <div className="flex justify-between text-green-400 text-sm font-semibold">
                          <span>Discount ({bundleDiscount}%)</span>
                          <span>
                            -£
                            {(
                              selectedServices.reduce(
                                (sum, s) => sum + s.startingPrice,
                                0,
                              ) - total
                            ).toLocaleString()}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-white text-xl font-black pt-2 border-t border-white/10">
                        <span>Total</span>
                        <span>£{total.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Unlock Next Discount */}
                    {bundleDiscount < 25 && (
                      <div className="bg-[#9333EA]/10 border border-[#9333EA]/30 rounded-lg p-3 mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <TrendingUp size={14} className="text-[#9333EA]" />
                          <span className="text-white text-xs font-semibold">
                            Unlock More Savings!
                          </span>
                        </div>
                        <p className="text-white/70 text-xs">
                          Add{" "}
                          {bundleDiscount === 0
                            ? "2 services"
                            : bundleDiscount === 10
                              ? "1 more service"
                              : bundleDiscount === 15
                                ? "1 more service"
                                : "1 more service"}{" "}
                          to get{" "}
                          {bundleDiscount === 0
                            ? "10%"
                            : bundleDiscount === 10
                              ? "15%"
                              : bundleDiscount === 15
                                ? "20%"
                                : "25%"}{" "}
                          off!
                        </p>
                      </div>
                    )}

                    {/* Checkout Button */}
                    <button
                      onClick={proceedToCheckout}
                      className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-4 rounded-xl font-bold hover:scale-105 transition-all shadow-xl flex items-center justify-center gap-2"
                    >
                      <span>Proceed to Checkout</span>
                      <ArrowRight size={20} />
                    </button>

                    <p className="text-white/50 text-xs text-center mt-3">
                      No payment required to get a quote
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
