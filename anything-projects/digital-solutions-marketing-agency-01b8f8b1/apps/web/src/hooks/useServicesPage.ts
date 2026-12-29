// @ts-nocheck
"use client";
import { useState } from "react";

export function useServicesPage(services) {
  const [selectedService, setSelectedService] = useState(null);
  const [showSlideshowModal, setShowSlideshowModal] = useState(false);
  const [showBundleBuilder, setShowBundleBuilder] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("name");

  const filteredServices = services.filter(
    (service) =>
      selectedCategory === "All" || service.category === selectedCategory,
  );

  const sortedServices = [...filteredServices].sort((a, b) => {
    if (sortBy === "name") return a.title.localeCompare(b.title);
    if (sortBy === "category") return a.category.localeCompare(b.category);
    if (sortBy === "price") {
      const aMinPrice = Math.min(...a.tiers.map((t) => t.price));
      const bMinPrice = Math.min(...b.tiers.map((t) => t.price));
      return aMinPrice - bMinPrice;
    }
    return 0;
  });

  const handleLearnMore = (service) => {
    console.log("handleLearnMore called with:", service);
    setSelectedService(service);
    setShowSlideshowModal(true);
  };

  const closeSlideshowModal = () => {
    console.log("closeSlideshowModal called");
    setShowSlideshowModal(false);
    setTimeout(() => setSelectedService(null), 300);
  };

  const handlePurchase = (item) => {
    console.log("handlePurchase called with item:", item);
    console.log("Setting checkoutItem and showCheckout to true");

    setCheckoutItem(item);
    setShowCheckout(true);
    setShowSlideshowModal(false);
    setShowBundleBuilder(false);

    console.log("Checkout state should now be:", {
      checkoutItem: item,
      showCheckout: true,
      showSlideshowModal: false,
      showBundleBuilder: false,
    });
  };

  const handleCloseCheckout = () => {
    console.log("handleCloseCheckout called");
    setShowCheckout(false);
    setCheckoutItem(null);
  };

  const handleOpenBundleBuilder = () => {
    console.log("handleOpenBundleBuilder called");
    setShowBundleBuilder(true);
  };

  const handleCloseBundleBuilder = () => {
    console.log("handleCloseBundleBuilder called");
    setShowBundleBuilder(false);
  };

  return {
    selectedService,
    showSlideshowModal,
    showBundleBuilder,
    showCheckout,
    checkoutItem,
    selectedCategory,
    sortBy,
    sortedServices,
    setSelectedCategory,
    setSortBy,
    handleLearnMore,
    closeSlideshowModal,
    handlePurchase,
    handleCloseCheckout,
    handleOpenBundleBuilder,
    handleCloseBundleBuilder,
  };
}
