// @ts-nocheck
"use client";
import { useState, useMemo } from "react";
import {
  ShoppingCart,
  Package,
  CheckCircle,
  X,
  Plus,
  Minus,
  Calculator,
  Zap,
  Crown,
  Star,
  ArrowRight,
  Gift,
  Mail,
  User,
} from "lucide-react";

export function BundleBuilder({ services, isOpen, onClose, onPurchase }) {
  const [selectedServices, setSelectedServices] = useState({});
  const [bundleType, setBundleType] = useState("custom");
  const [showGuestCheckout, setShowGuestCheckout] = useState(false);
  const [guestEmail, setGuestEmail] = useState("");
  const [guestName, setGuestName] = useState("");

  if (!isOpen) return null;

  // Bundle discount tiers
  const bundleDiscounts = {
    2: 10,
    3: 15,
    4: 20,
    5: 25,
  };

  // Pre-defined bundles
  const predefinedBundles = {
    starter: {
      name: "Startup Bundle",
      description: "Perfect for new businesses getting started",
      icon: Zap,
      color: "from-blue-500 to-cyan-500",
      services: [
        { serviceId: "web-development", tierIndex: 0 },
        { serviceId: "seo-marketing", tierIndex: 0 },
        { serviceId: "design-services", tierIndex: 0 },
      ],
      discount: 20,
      popular: false,
    },
    professional: {
      name: "Professional Bundle",
      description: "Comprehensive solution for growing businesses",
      icon: Crown,
      color: "from-purple-500 to-pink-500",
      services: [
        { serviceId: "web-development", tierIndex: 1 },
        { serviceId: "ecommerce-development", tierIndex: 0 },
        { serviceId: "seo-marketing", tierIndex: 0 },
        { serviceId: "ai-chatbot-integration", tierIndex: 0 },
      ],
      discount: 25,
      popular: true,
    },
    enterprise: {
      name: "Enterprise Bundle",
      description: "Complete digital transformation package",
      icon: Star,
      color: "from-orange-500 to-red-500",
      services: [
        { serviceId: "web-development", tierIndex: 2 },
        { serviceId: "ecommerce-development", tierIndex: 1 },
        { serviceId: "mobile-app-development", tierIndex: 1 },
        { serviceId: "seo-marketing", tierIndex: 1 },
        { serviceId: "ai-chatbot-integration", tierIndex: 1 },
      ],
      discount: 30,
      popular: false,
    },
  };

  const calculateBundlePrice = () => {
    const servicesCount = Object.keys(selectedServices).length;
    let totalPrice = 0;

    Object.entries(selectedServices).forEach(([serviceId, tierIndex]) => {
      const service = services.find((s) => s.id === serviceId);
      if (service && service.tiers[tierIndex]) {
        totalPrice += service.tiers[tierIndex].price;
      }
    });

    let discountPercent = 0;
    if (servicesCount >= 5) discountPercent = bundleDiscounts[5];
    else if (servicesCount >= 2)
      discountPercent = bundleDiscounts[servicesCount];

    const discount = totalPrice * (discountPercent / 100);
    return {
      originalPrice: totalPrice,
      discountPercent,
      discount,
      finalPrice: totalPrice - discount,
    };
  };

  const handleServiceSelect = (serviceId, tierIndex) => {
    setSelectedServices((prev) => {
      const newSelected = { ...prev };
      if (newSelected[serviceId] === tierIndex) {
        delete newSelected[serviceId];
      } else {
        newSelected[serviceId] = tierIndex;
      }
      return newSelected;
    });
  };

  const loadPredefinedBundle = (bundleKey) => {
    const bundle = predefinedBundles[bundleKey];
    const newSelected = {};

    bundle.services.forEach(({ serviceId, tierIndex }) => {
      newSelected[serviceId] = tierIndex;
    });

    setSelectedServices(newSelected);
    setBundleType(bundleKey);
  };

  const pricing = calculateBundlePrice();
  const selectedCount = Object.keys(selectedServices).length;

  const handlePurchaseBundle = async () => {
    try {
      const checkAuthResponse = await fetch("/api/auth/token");
      const isAuthenticated = checkAuthResponse.ok;

      if (!isAuthenticated && (!guestEmail || !guestName)) {
        setShowGuestCheckout(true);
        return;
      }

      const selectedItems = Object.entries(selectedServices).map(
        ([serviceId, tierIndex]) => {
          const service = services.find((s) => s.id === serviceId);
          const tier = service?.tiers?.[tierIndex];

          if (!service || !tier) {
            throw new Error(
              `Invalid service configuration for ${serviceId}. Please try selecting the service again.`,
            );
          }

          return {
            id: `${serviceId}-${tier.name.toLowerCase().replace(/\s+/g, "-")}`,
            name: `${service.title} - ${tier.name}`,
            price: tier.price,
            service: service.title,
            tier: tier.name,
            period: tier.period || "one-time",
            quantity: 1,
            serviceId: serviceId,
            tierIndex: tierIndex,
            description: `${service.title} - ${tier.name}: ${tier.description || service.description}`,
          };
        },
      );

      const subtotal = selectedItems.reduce((sum, item) => sum + item.price, 0);
      const checkoutData = {
        items: selectedItems,
        subtotal: subtotal,
        multiServiceDiscount: pricing.discount,
        annualDiscount: 0,
        finalTotal: pricing.finalPrice,
        paymentMode: "one-time",
        guestEmail: isAuthenticated ? "" : guestEmail,
        guestName: isAuthenticated ? "" : guestName,
        redirectURL: window.location.origin + "/services",
      };

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(checkoutData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || `Failed to create checkout session: ${response.status}`,
        );
      }

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (error) {
      alert(
        `There was an error processing your bundle order: ${error.message}. Please try again or contact support.`,
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      />

      {showGuestCheckout && (
        <div className="absolute inset-0 flex items-center justify-center z-60 p-4">
          <div className="bg-linear-to-br from-[#1a1a3e] to-[#262654] border-2 border-[#9333EA] rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-2">
              Quick Checkout
            </h3>
            <p className="text-white/70 mb-6">
              Enter your details to complete your purchase
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-white/80 text-sm mb-2 block">
                  Your Name
                </label>
                <div className="relative">
                  <User
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40"
                    size={18}
                  />
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="John Smith"
                    className="w-full bg-white/10 text-white placeholder-white/40 px-10 py-3 rounded-xl border border-white/20 focus:border-[#9333EA] focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40"
                    size={18}
                  />
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full bg-white/10 text-white placeholder-white/40 px-10 py-3 rounded-xl border border-white/20 focus:border-[#9333EA] focus:outline-hidden"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowGuestCheckout(false)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl font-semibold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (guestEmail && guestName) {
                    setShowGuestCheckout(false);
                    handlePurchaseBundle();
                  } else {
                    alert("Please enter your name and email");
                  }
                }}
                className="flex-1 bg-linear-to-r from-[#9333EA] to-[#4F46E5] hover:from-[#7C3AED] hover:to-[#3730A3] text-white py-3 rounded-xl font-semibold transition-all"
              >
                Continue to Payment
              </button>
            </div>

            <p className="text-white/60 text-xs mt-4 text-center">
              An account will be created for you after payment
            </p>
          </div>
        </div>
      )}

      <div className="relative w-full max-w-7xl max-h-[95vh] overflow-y-auto bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] border border-white/20 rounded-3xl shadow-2xl">
        <div className="sticky top-0 bg-linear-to-r from-[#050510]/95 via-[#0f0f25]/95 to-[#1a0d30]/95 backdrop-blur-xl border-b border-white/10 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center">
                <Package size={24} className="text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Bundle Builder
                </h2>
                <p className="text-white/70">
                  Create your perfect service package and save up to 30%
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {selectedCount > 0 && (
                <div className="bg-[#9333EA] text-white px-4 py-2 rounded-xl">
                  {selectedCount} service{selectedCount !== 1 ? "s" : ""}{" "}
                  selected
                </div>
              )}
              <button
                onClick={onClose}
                className="w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-xl flex items-center justify-center transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
              <Gift className="text-[#9333EA]" size={20} />
              <span>Popular Bundles</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(predefinedBundles).map(([key, bundle]) => (
                <PredefinedBundleCard
                  key={key}
                  bundle={bundle}
                  bundleKey={key}
                  services={services}
                  onSelect={() => loadPredefinedBundle(key)}
                  isSelected={bundleType === key}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-2">
              <h3 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
                <Calculator className="text-[#9333EA]" size={20} />
                <span>Build Custom Bundle</span>
              </h3>

              <div className="space-y-6">
                {services.map((service) => (
                  <ServiceBundleCard
                    key={service.id}
                    service={service}
                    selectedTierIndex={selectedServices[service.id]}
                    onTierSelect={(tierIndex) =>
                      handleServiceSelect(service.id, tierIndex)
                    }
                  />
                ))}
              </div>
            </div>

            <div className="xl:col-span-1">
              <div className="sticky top-28">
                <BundleSummary
                  selectedServices={selectedServices}
                  services={services}
                  pricing={pricing}
                  onPurchase={handlePurchaseBundle}
                  canPurchase={selectedCount >= 2}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PredefinedBundleCard({
  bundle,
  bundleKey,
  services,
  onSelect,
  isSelected,
}) {
  const totalPrice = bundle.services.reduce((sum, { serviceId, tierIndex }) => {
    const service = services.find((s) => s.id === serviceId);
    return sum + (service?.tiers[tierIndex]?.price || 0);
  }, 0);

  const discountedPrice = totalPrice * (1 - bundle.discount / 100);

  return (
    <div
      className={`relative backdrop-blur-xl bg-white/10 border rounded-2xl p-6 cursor-pointer transition-all duration-300 ${
        isSelected
          ? "border-[#9333EA] ring-2 ring-[#9333EA]/20 bg-white/15"
          : "border-white/20 hover:border-white/30 hover:bg-white/15"
      }`}
      onClick={onSelect}
    >
      {bundle.popular && (
        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
          <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white text-xs px-3 py-1 rounded-full">
            Most Popular
          </div>
        </div>
      )}

      <div
        className={`w-12 h-12 bg-linear-to-r ${bundle.color} rounded-xl flex items-center justify-center mb-4`}
      >
        <bundle.icon size={20} className="text-white" />
      </div>

      <h4 className="text-white font-semibold text-lg mb-2">{bundle.name}</h4>
      <p className="text-white/70 text-sm mb-4">{bundle.description}</p>

      <div className="space-y-3 mb-4">
        <div className="flex justify-between items-center">
          <span className="text-white/60 line-through">
            £{totalPrice.toLocaleString()}
          </span>
          <span className="text-green-400 font-medium">
            Save {bundle.discount}%
          </span>
        </div>
        <div className="text-2xl font-bold text-[#9333EA]">
          £{discountedPrice.toLocaleString()}
        </div>
      </div>

      <div className="text-sm text-white/60">
        {bundle.services.length} services included
      </div>

      {isSelected && (
        <div className="absolute top-4 right-4">
          <CheckCircle size={20} className="text-green-400" />
        </div>
      )}
    </div>
  );
}

function ServiceBundleCard({ service, selectedTierIndex, onTierSelect }) {
  const isSelected = selectedTierIndex !== undefined;

  return (
    <div
      className={`backdrop-blur-xl bg-white/10 border rounded-2xl p-6 transition-all duration-300 ${
        isSelected
          ? "border-[#9333EA] ring-2 ring-[#9333EA]/20"
          : "border-white/20"
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div
            className={`w-10 h-10 bg-linear-to-r ${service.color} rounded-lg flex items-center justify-center`}
          >
            <service.icon size={20} className="text-white" />
          </div>
          <div>
            <h4 className="text-white font-semibold">{service.title}</h4>
            <p className="text-white/70 text-sm">{service.category}</p>
          </div>
        </div>
        {isSelected && <CheckCircle size={20} className="text-green-400" />}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {service.tiers.map((tier, index) => (
          <TierOption
            key={index}
            tier={tier}
            index={index}
            isSelected={selectedTierIndex === index}
            onSelect={() => onTierSelect(index)}
          />
        ))}
      </div>
    </div>
  );
}

function TierOption({ tier, index, isSelected, onSelect }) {
  return (
    <div
      className={`cursor-pointer border rounded-xl p-3 transition-all duration-300 ${
        isSelected
          ? "border-[#9333EA] bg-[#9333EA]/20 ring-2 ring-[#9333EA]/20"
          : "border-white/20 bg-white/5 hover:border-white/30 hover:bg-white/10"
      }`}
      onClick={onSelect}
    >
      <div className="text-center">
        <div
          className={`text-sm font-medium mb-1 ${tier.popular ? "text-[#9333EA]" : "text-white"}`}
        >
          {tier.name}
          {tier.popular && <span className="ml-1 text-xs">⭐</span>}
        </div>
        <div className="text-lg font-bold text-white">{tier.priceDisplay}</div>
        <div className="text-xs text-white/60">{tier.timeline}</div>
      </div>
    </div>
  );
}

function BundleSummary({
  selectedServices,
  services,
  pricing,
  onPurchase,
  canPurchase,
}) {
  return (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
        <ShoppingCart size={20} className="text-[#9333EA]" />
        <span>Bundle Summary</span>
      </h3>

      <div className="space-y-4 mb-6">
        {Object.entries(selectedServices).map(([serviceId, tierIndex]) => {
          const service = services.find((s) => s.id === serviceId);
          const tier = service?.tiers[tierIndex];

          if (!service || !tier) return null;

          return (
            <div
              key={serviceId}
              className="flex justify-between items-center py-3 border-b border-white/10"
            >
              <div>
                <div className="text-white font-medium">{service.title}</div>
                <div className="text-white/70 text-sm">{tier.name}</div>
              </div>
              <div className="text-white font-semibold">
                £{tier.price.toLocaleString()}
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-3 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-white/70">Subtotal</span>
          <span className="text-white">
            £{pricing.originalPrice.toLocaleString()}
          </span>
        </div>

        {pricing.discountPercent > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-green-400">
              Bundle Discount ({pricing.discountPercent}%)
            </span>
            <span className="text-green-400">
              -£{pricing.discount.toLocaleString()}
            </span>
          </div>
        )}

        <div className="border-t border-white/20 pt-3">
          <div className="flex justify-between items-center">
            <span className="text-white font-semibold text-lg">Total</span>
            <span className="text-[#9333EA] font-bold text-2xl">
              £{pricing.finalPrice.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {Object.keys(selectedServices).length >= 2 && (
        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 mb-6">
          <div className="flex items-center space-x-2 mb-2">
            <Gift size={16} className="text-green-400" />
            <span className="text-green-300 font-medium">Bundle Savings!</span>
          </div>
          <div className="text-green-200 text-sm">
            You're saving £{pricing.discount.toLocaleString()} with this bundle
          </div>
        </div>
      )}

      <button
        onClick={onPurchase}
        disabled={!canPurchase}
        className={`w-full py-4 px-6 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-2 ${
          canPurchase
            ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] hover:from-[#7C3AED] hover:to-[#3730A3] text-white transform hover:scale-105"
            : "bg-white/10 text-white/50 cursor-not-allowed"
        }`}
      >
        <Package size={18} />
        <span>{canPurchase ? "Purchase Bundle" : "Select 2+ Services"}</span>
        {canPurchase && <ArrowRight size={18} />}
      </button>

      {!canPurchase && (
        <p className="text-white/60 text-sm mt-3 text-center">
          Select at least 2 services to create a bundle
        </p>
      )}
    </div>
  );
}
