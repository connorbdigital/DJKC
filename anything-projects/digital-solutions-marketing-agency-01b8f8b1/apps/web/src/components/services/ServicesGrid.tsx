// @ts-nocheck
"use client";
import ServiceCard from "./ServiceCard";

export default function ServicesGrid({
  services,
  onServiceSelect,
  formatPrice,
  pricingLoading,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
      {services.map((service, index) => (
        <ServiceCard
          key={index}
          service={service}
          onLearnMore={() => onServiceSelect(service)}
          formatPrice={formatPrice}
          pricingLoading={pricingLoading}
        />
      ))}
    </div>
  );
}
