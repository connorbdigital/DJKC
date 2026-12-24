// @ts-nocheck
"use client";
import { useState } from "react";
import { ServiceCard } from "./ServiceCard";
import { ServiceSlideshowModal } from "./ServiceSlideshowModal";
import { services } from "@/data/servicesData";
import { useCart } from "@/hooks/useCart";

export function ServicesGrid() {
  const [selectedService, setSelectedService] = useState(null);
  const [showSlideshowModal, setShowSlideshowModal] = useState(false);
  const { addToCart } = useCart();

  const handleLearnMore = (service) => {
    setSelectedService(service);
    setShowSlideshowModal(true);
  };

  const handleAddToCart = (serviceItem) => {
    addToCart(serviceItem);
  };

  const closeSlideshowModal = () => {
    setShowSlideshowModal(false);
    setTimeout(() => setSelectedService(null), 300);
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((service, index) => (
          <ServiceCard
            key={service.id}
            service={service}
            index={index}
            isVisible={true}
            onLearnMore={handleLearnMore}
            onAddToCart={handleAddToCart}
          />
        ))}
      </div>

      <ServiceSlideshowModal
        service={selectedService}
        isOpen={showSlideshowModal}
        onClose={closeSlideshowModal}
        onAddToCart={handleAddToCart}
      />
    </>
  );
}