// @ts-nocheck
export function getProductId(serviceName, tierName) {
  const serviceMap = {
    "Web Development": {
      Basic: "starter-website",
      Standard: "business-website",
      Premium: "professional-website",
      Enterprise: "enterprise-website",
      "Enterprise Plus": "enterprise-plus",
    },
    "E-Commerce Development": {
      Basic: "starter-store",
      Professional: "professional-store",
      Enterprise: "enterprise-store",
    },
    "Mobile App Development": {
      Basic: "starter-app",
      Professional: "professional-app",
      Enterprise: "enterprise-app",
    },
    "Digital Marketing": {
      Basic: "local-marketing",
      Professional: "professional-marketing",
      Enterprise: "enterprise-marketing",
    },
    "UI/UX Design": {
      Basic: "essential-design",
      Professional: "professional-design",
      Enterprise: "enterprise-design",
    },
    "AI & Automation": {
      Basic: "basic-automation",
      Professional: "professional-automation",
      Enterprise: "enterprise-ai-suite",
    },
    "Cloud Infrastructure": {
      Basic: "essential-hosting",
      Professional: "business-cloud",
      Enterprise: "enterprise-cloud",
    },
    Cybersecurity: {
      Basic: "security-audit",
      Professional: "managed-security",
      Enterprise: "enterprise-security",
    },
    "Database Management": {
      Basic: "database-setup",
      Professional: "managed-database",
      Enterprise: "enterprise-database",
    },
  };

  return (
    serviceMap[serviceName]?.[tierName] ||
    `${serviceName.toLowerCase().replace(/\s+/g, "-")}-${tierName.toLowerCase()}`
  );
}

export function createBundleCheckoutData(item, formData) {
  return {
    items: item.services.map((service) => ({
      id: `${service.serviceId}-${service.tier.toLowerCase().replace(/\s+/g, "-")}`,
      name: `${service.serviceName} - ${service.tier}`,
      price: service.price,
      quantity: 1,
      period: "one-time",
    })),
    subtotal: item.pricing.originalPrice,
    multiServiceDiscount: item.pricing.discount,
    annualDiscount: 0,
    finalTotal: item.pricing.finalPrice,
    guestEmail: formData.email,
    guestName: `${formData.firstName} ${formData.lastName}`,
    redirectURL: window.location.origin + "/services",
    paymentMode: "one-time",
  };
}

export function createServiceCheckoutData(item, formData) {
  return {
    product: getProductId(item.service || item.title, item.tier || item.name),
    serviceName: `${item.service || item.title} - ${item.tier || item.name}`,
    price: item.price,
    guestEmail: formData.email,
    guestName: `${formData.firstName} ${formData.lastName}`,
    redirectURL: window.location.origin + "/services",
    paymentMode: "one-time",
  };
}
