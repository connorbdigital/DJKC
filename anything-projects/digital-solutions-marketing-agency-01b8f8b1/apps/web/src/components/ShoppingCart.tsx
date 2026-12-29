// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { 
  ShoppingCart, 
  X, 
  Plus, 
  Minus, 
  Trash2, 
  CreditCard, 
  Calendar,
  Percent,
  Tag,
  ArrowRight,
  Gift
} from "lucide-react";
import { formatServicePrice } from "@/data/pricingData";
import useUser from "@/utils/useUser";

export default function ShoppingCartModal({ isOpen, onClose, cart, updateCart, removeFromCart, clearCart }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMode, setPaymentMode] = useState("one-time"); // "one-time" or "monthly"
  const [guestInfo, setGuestInfo] = useState({ name: "", email: "" });
  const [showGuestForm, setShowGuestForm] = useState(false);
  const { data: user } = useUser();

  // Calculate discounts
  const calculateDiscounts = () => {
    let subtotal = 0;
    let multiServiceDiscount = 0;
    let annualDiscount = 0;

    // Calculate subtotal
    cart.forEach(item => {
      const price = typeof item.price === 'string' 
        ? parseInt(item.price.replace(/[£,]/g, '')) 
        : item.price;
      
      if (item.period === 'monthly' && paymentMode === 'monthly') {
        subtotal += price * item.quantity * 12; // Annual calculation for discount
      } else {
        subtotal += price * item.quantity;
      }
    });

    // Multi-service discount
    const serviceCount = cart.reduce((total, item) => total + item.quantity, 0);
    if (serviceCount >= 2 && serviceCount < 4) {
      multiServiceDiscount = subtotal * 0.10; // 10% for 2-3 services
    } else if (serviceCount >= 4 && serviceCount < 6) {
      multiServiceDiscount = subtotal * 0.15; // 15% for 4-5 services
    } else if (serviceCount >= 6) {
      multiServiceDiscount = subtotal * 0.20; // 20% for 6+ services
    }

    // Annual payment discount (additional 15% if paying annually for monthly services)
    const hasMonthlyServices = cart.some(item => item.period === 'monthly');
    if (hasMonthlyServices && paymentMode === 'annual') {
      annualDiscount = subtotal * 0.15;
    }

    return { subtotal, multiServiceDiscount, annualDiscount, serviceCount };
  };

  const { subtotal, multiServiceDiscount, annualDiscount, serviceCount } = calculateDiscounts();
  const totalDiscount = multiServiceDiscount + annualDiscount;
  const finalTotal = Math.max(0, subtotal - totalDiscount);

  // Format price helper
  const formatPrice = (price) => {
    if (typeof price === 'string') {
      return price;
    }
    return `£${price.toLocaleString()}`;
  };

  const handleCheckout = async () => {
    if (!user && (!guestInfo.name || !guestInfo.email)) {
      setShowGuestForm(true);
      return;
    }

    setIsProcessing(true);

    try {
      const checkoutData = {
        items: cart.map(item => ({
          name: item.name,
          price: typeof item.price === 'string' 
            ? parseInt(item.price.replace(/[£,]/g, '')) 
            : item.price,
          quantity: item.quantity,
          period: item.period
        })),
        paymentMode,
        subtotal,
        multiServiceDiscount,
        annualDiscount,
        finalTotal,
        redirectURL: window.location.href,
        ...(guestInfo.email && { guestEmail: guestInfo.email, guestName: guestInfo.name })
      };

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(checkoutData)
      });

      if (!response.ok) {
        throw new Error("Failed to create checkout session");
      }

      const { url } = await response.json();
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Sorry, there was an error processing your order. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/20">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center">
              <ShoppingCart size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Shopping Cart</h2>
              <p className="text-white/60 text-sm">{cart.length} items selected</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors"
          >
            <X size={16} className="text-white" />
          </button>
        </div>

        <div className="flex flex-col lg:flex-row h-full">
          {/* Items List */}
          <div className="flex-1 p-6 overflow-y-auto">
            {cart.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart size={64} className="text-white/30 mx-auto mb-4" />
                <p className="text-white/60 text-lg mb-2">Your cart is empty</p>
                <p className="text-white/40 text-sm">Add services to get started</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item, index) => (
                  <div key={index} className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-white font-semibold mb-1">{item.name}</h3>
                        <p className="text-white/60 text-sm mb-2">{item.description}</p>
                        <div className="flex items-center space-x-2">
                          <span className="text-[#9333EA] font-bold">
                            {formatPrice(item.price)}
                          </span>
                          {item.period && item.period !== 'one-time' && (
                            <span className="text-white/60 text-xs">/{item.period}</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => updateCart(item, Math.max(1, item.quantity - 1))}
                            className="w-6 h-6 bg-white/10 hover:bg-white/20 rounded-sm flex items-center justify-center"
                          >
                            <Minus size={12} className="text-white" />
                          </button>
                          <span className="text-white font-medium w-8 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateCart(item, item.quantity + 1)}
                            className="w-6 h-6 bg-white/10 hover:bg-white/20 rounded-sm flex items-center justify-center"
                          >
                            <Plus size={12} className="text-white" />
                          </button>
                        </div>
                        
                        <button
                          onClick={() => removeFromCart(item)}
                          className="w-8 h-8 bg-red-500/20 hover:bg-red-500/30 rounded-lg flex items-center justify-center ml-2"
                        >
                          <Trash2 size={14} className="text-red-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {cart.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="w-full text-white/60 hover:text-white text-sm transition-colors py-2"
                  >
                    Clear All Items
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Checkout Panel */}
          {cart.length > 0 && (
            <div className="lg:w-96 border-t lg:border-t-0 lg:border-l border-white/20 p-6">
              {/* Payment Mode Toggle */}
              <div className="mb-6">
                <label className="text-white font-semibold text-sm mb-3 block">Payment Mode</label>
                <div className="bg-white/10 p-1 rounded-lg">
                  <button
                    onClick={() => setPaymentMode("one-time")}
                    className={`w-full py-2 px-4 rounded-md text-sm font-medium transition-all ${
                      paymentMode === "one-time"
                        ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    <CreditCard size={16} className="inline mr-2" />
                    One-time Payment
                  </button>
                  {cart.some(item => item.period === 'monthly') && (
                    <button
                      onClick={() => setPaymentMode("annual")}
                      className={`w-full py-2 px-4 rounded-md text-sm font-medium transition-all mt-1 ${
                        paymentMode === "annual"
                          ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                          : "text-white/70 hover:text-white"
                      }`}
                    >
                      <Calendar size={16} className="inline mr-2" />
                      Annual (Save 15%)
                    </button>
                  )}
                </div>
              </div>

              {/* Order Summary */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-white/80">
                  <span>Subtotal</span>
                  <span>£{subtotal.toLocaleString()}</span>
                </div>

                {multiServiceDiscount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span className="flex items-center">
                      <Gift size={14} className="mr-1" />
                      Multi-Service Discount ({serviceCount}+ services)
                    </span>
                    <span>-£{multiServiceDiscount.toLocaleString()}</span>
                  </div>
                )}

                {annualDiscount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span className="flex items-center">
                      <Percent size={14} className="mr-1" />
                      Annual Payment Discount
                    </span>
                    <span>-£{annualDiscount.toLocaleString()}</span>
                  </div>
                )}

                <div className="border-t border-white/20 pt-4">
                  <div className="flex justify-between text-white font-bold text-lg">
                    <span>Total</span>
                    <span>£{finalTotal.toLocaleString()}</span>
                  </div>
                  {totalDiscount > 0 && (
                    <p className="text-green-400 text-xs mt-1">
                      You saved £{totalDiscount.toLocaleString()}!
                    </p>
                  )}
                </div>
              </div>

              {/* Guest Form */}
              {showGuestForm && !user && (
                <div className="mb-6 p-4 bg-white/10 rounded-xl border border-white/20">
                  <h4 className="text-white font-semibold mb-3 text-sm">Complete Your Order</h4>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={guestInfo.name}
                      onChange={(e) => setGuestInfo(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/60 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                    />
                    <input
                      type="email"
                      placeholder="Your Email"
                      value={guestInfo.email}
                      onChange={(e) => setGuestInfo(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/60 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                    />
                  </div>
                </div>
              )}

              {/* Discount Info */}
              <div className="bg-linear-to-r from-[#9333EA]/10 to-[#4F46E5]/10 border border-[#9333EA]/30 rounded-lg p-3 mb-6">
                <div className="flex items-center mb-2">
                  <Tag size={14} className="text-[#9333EA] mr-2" />
                  <span className="text-white font-medium text-sm">Available Discounts</span>
                </div>
                <div className="text-xs text-white/70 space-y-1">
                  <p>• 2-3 services: 10% discount</p>
                  <p>• 4-5 services: 15% discount</p>
                  <p>• 6+ services: 20% discount</p>
                  <p>• Annual payment: Additional 15% off monthly services</p>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleCheckout}
                disabled={isProcessing}
                className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 px-6 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {isProcessing ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <CreditCard size={20} />
                    <span>Proceed to Payment</span>
                    <ArrowRight size={16} />
                  </div>
                )}
              </button>

              {!user && (
                <p className="text-white/60 text-xs text-center mt-3">
                  No account needed - we'll create one for you after payment
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}