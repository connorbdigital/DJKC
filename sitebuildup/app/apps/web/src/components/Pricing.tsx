// @ts-nocheck
"use client";
import { useState } from "react";
import usePricing from "@/utils/usePricing";
import useUser from "@/utils/useUser";
import ServiceModal from "@/components/common/ServiceModal";
import { useCart } from "@/hooks/useCart";
import { usePricingCheckout } from "@/hooks/usePricingCheckout";
import { PricingHeader } from "./Pricing/PricingHeader";
import { SubscriptionPlanCard } from "./Pricing/SubscriptionPlanCard";
import { ServicesSection } from "./Pricing/ServicesSection";
import { CustomCTA } from "./Pricing/CustomCTA";
import ShoppingCartModal from "@/components/ShoppingCart";
import { subscriptionPlans } from "@/data/subscriptionPlans";
import { appDevelopmentServices } from "@/data/appDevelopmentServices";
import { ShoppingCart } from "lucide-react";

export default function Pricing() {
  const { formatPrice } = usePricing();
  const { data: user } = useUser();
  const [selectedService, setSelectedService] = useState(null);
  const [showServiceModal, setShowServiceModal] = useState(false);

  const {
    cart,
    addToCart,
    updateCart,
    removeFromCart,
    clearCart,
    getTotalItems,
    getCartSummary,
  } = useCart();
  const [showCart, setShowCart] = useState(false);

  const {
    processingPlan,
    showGuestForm,
    guestInfo,
    setGuestInfo,
    setShowGuestForm,
    handleGuestCheckout,
    handlePlanPurchase,
    handleServicePurchase,
    handlePurchaseNow,
  } = usePricingCheckout();

  const handleLearnMore = (service) => {
    setSelectedService(service);
    setShowServiceModal(true);
  };

  const handlePurchase = (service) => {
    handleServicePurchase(service, user, handlePlanPurchase);
  };

  const handleTierPurchaseNow = (tier, serviceTitle) => {
    handlePurchaseNow(tier, serviceTitle);
  };

  return (
    <section
      id="pricing"
      className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden"
    >
      {/* Floating Cart Button */}
      {cart.length > 0 && (
        <button
          onClick={() => setShowCart(true)}
          className="fixed bottom-6 right-6 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 z-40 group"
        >
          <ShoppingCart size={24} />
          {getTotalItems() > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center animate-pulse">
              {getTotalItems()}
            </span>
          )}
          <div className="absolute bottom-full right-0 mb-2 bg-black/80 text-white text-xs px-2 py-1 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            {getTotalItems()} item{getTotalItems() !== 1 ? "s" : ""} in cart
          </div>
        </button>
      )}

      <div className="absolute inset-0 bg-linear-to-br from-[#4F46E5]/5 to-[#9333EA]/5 pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-72 h-72 sm:w-96 sm:h-96 bg-[#4F46E5]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/3 right-1/3 w-72 h-72 sm:w-96 sm:h-96 bg-[#9333EA]/10 rounded-full blur-3xl pointer-events-none animate-pulse delay-1000" />

      <div className="max-w-7xl mx-auto relative z-10">
        <PricingHeader />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto mb-16">
          {subscriptionPlans.map((plan, index) => (
            <SubscriptionPlanCard
              key={index}
              plan={plan}
              formatPrice={formatPrice}
              processingPlan={processingPlan}
              showGuestForm={showGuestForm}
              guestInfo={guestInfo}
              setGuestInfo={setGuestInfo}
              onPlanPurchase={(plan) => handlePlanPurchase(plan, user)}
              onGuestCheckout={handleGuestCheckout}
              setShowGuestForm={setShowGuestForm}
              user={user}
            />
          ))}
        </div>

        <ServicesSection
          onLearnMore={handleLearnMore}
          onPurchase={handlePurchase}
          addToCart={addToCart}
        />

        <CustomCTA />
      </div>

      {/* Service Modal */}
      <ServiceModal
        service={selectedService}
        isOpen={showServiceModal}
        onClose={() => {
          setShowServiceModal(false);
          setSelectedService(null);
        }}
      />

      {/* Shopping Cart Modal */}
      <ShoppingCartModal
        isOpen={showCart}
        onClose={() => setShowCart(false)}
        cart={cart}
        updateCart={updateCart}
        removeFromCart={removeFromCart}
        clearCart={clearCart}
      />
    </section>
  );
}
