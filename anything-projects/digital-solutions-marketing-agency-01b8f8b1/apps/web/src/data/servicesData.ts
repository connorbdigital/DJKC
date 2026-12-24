// @ts-nocheck
// Import comprehensive services from master services file
import { masterServices, categories } from "./masterServices";

// Export the services for use throughout the app
export const services = masterServices;
export { categories };

// Discount calculation helper
export const calculateDiscount = (cartItems) => {
  if (cartItems.length < 2) return 0;

  let totalDiscount = 0;
  cartItems.forEach((item) => {
    if (item.discount) {
      const discountAmount = (item.price * item.discount) / 100;
      totalDiscount += discountAmount * item.quantity;
    }
  });

  return totalDiscount;
};

// Recommended services based on current selection
export const getRecommendedServices = (currentServiceIds) => {
  const recommendations = {
    "web-development": ["mobile-app-development", "design-services"],
    "mobile-app-development": ["web-development", "ai-chatbot-integration"],
    "ai-chatbot-integration": ["web-development", "seo-marketing"],
    "seo-marketing": ["web-development", "design-services"],
    "design-services": ["web-development", "mobile-app-development"],
    "backend-development": ["web-development", "ai-chatbot-integration"],
    "ecommerce-development": ["seo-marketing", "design-services"],
    "automation-workflows": ["ai-chatbot-integration", "crm-setup"],
    "booking-system": ["web-development", "automation-workflows"],
    "crm-setup": ["seo-marketing", "automation-workflows"],
    "membership-systems": ["web-development", "backend-development"],
    "frontend-development": ["web-development", "design-services"],
    "hosting-support": ["web-development", "seo-marketing"],
  };

  const allRecommended = new Set();
  currentServiceIds.forEach((id) => {
    if (recommendations[id]) {
      recommendations[id].forEach((recId) => allRecommended.add(recId));
    }
  });

  // Remove services already in cart
  currentServiceIds.forEach((id) => allRecommended.delete(id));

  return Array.from(allRecommended)
    .map((id) => masterServices.find((service) => service.id === id))
    .filter(Boolean);
};
