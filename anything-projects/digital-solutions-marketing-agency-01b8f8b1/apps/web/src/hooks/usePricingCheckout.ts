// @ts-nocheck
"use client";
import { useState } from "react";

export function usePricingCheckout() {
  const [processingPlan, setProcessingPlan] = useState(null);
  const [showGuestForm, setShowGuestForm] = useState(null);
  const [guestInfo, setGuestInfo] = useState({ name: "", email: "" });
  const [processingCart, setProcessingCart] = useState(false);

  const handleGuestCheckout = async (plan) => {
    if (!guestInfo.email || !guestInfo.name) {
      alert("Please enter your name and email to continue.");
      return;
    }

    setProcessingPlan(plan.name);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product: plan.name.toLowerCase().replace(/\s+/g, "-") + "-plan",
          redirectURL: window.location.href,
          serviceName: plan.name + " Plan",
          price: parseInt(plan.price.replace(/[£,]/g, "")),
          guestEmail: guestInfo.email,
          guestName: guestInfo.name,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create checkout session");
      }

      const { url } = await response.json();
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert(
        "Sorry, there was an error processing your payment. Please try again or contact support.",
      );
    } finally {
      setProcessingPlan(null);
      setShowGuestForm(null);
    }
  };

  const handleCartCheckout = async (
    cart,
    user,
    paymentMode = "one-time",
    cartSummary,
  ) => {
    if (!cart || cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    setProcessingCart(true);

    try {
      const checkoutData = {
        items: cart.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity || 1,
          description: item.description,
          period: item.period || "one-time",
        })),
        paymentMode,
        redirectURL: window.location.href,
        subtotal: cartSummary.subtotal,
        multiServiceDiscount: cartSummary.multiServiceDiscount,
        annualDiscount: cartSummary.annualDiscount,
        finalTotal: cartSummary.finalTotal,
      };

      // Add guest info if not authenticated
      if (!user && guestInfo.email && guestInfo.name) {
        checkoutData.guestEmail = guestInfo.email;
        checkoutData.guestName = guestInfo.name;
      }

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(checkoutData),
      });

      if (!response.ok) {
        throw new Error("Failed to create checkout session");
      }

      const { url } = await response.json();
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error("Cart checkout error:", error);
      alert(
        "Sorry, there was an error processing your payment. Please try again or contact support.",
      );
    } finally {
      setProcessingCart(false);
    }
  };

  const handleGuestCartCheckout = async (cart, paymentMode, cartSummary) => {
    if (!guestInfo.email || !guestInfo.name) {
      alert("Please enter your name and email to continue.");
      return;
    }

    await handleCartCheckout(cart, null, paymentMode, cartSummary);
  };

  const handlePlanPurchase = async (plan, user) => {
    if (user) {
      setProcessingPlan(plan.name);

      try {
        const response = await fetch("/api/checkout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            product: plan.name.toLowerCase().replace(/\s+/g, "-") + "-plan",
            redirectURL: window.location.href,
            serviceName: plan.name + " Plan",
            price: parseInt(plan.price.replace(/[£,]/g, "")),
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to create checkout session");
        }

        const { url } = await response.json();
        if (url) {
          window.location.href = url;
        }
      } catch (error) {
        console.error("Payment error:", error);
        alert(
          "Sorry, there was an error processing your payment. Please try again or contact support.",
        );
      } finally {
        setProcessingPlan(null);
      }
    } else {
      setShowGuestForm(plan.name);
    }
  };

  const handleServicePurchase = (service, user, handlePlanPurchase) => {
    const serviceData = {
      name: service.name,
      price: service.price,
      stripeProduct: service.name.toLowerCase().replace(/\s+/g, "-"),
    };

    if (user) {
      handlePlanPurchase(serviceData, user);
    } else {
      setShowGuestForm(serviceData.name);
    }
  };

  const handlePurchaseNow = async (tier, serviceTitle) => {
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product: `${serviceTitle.toLowerCase().replace(/\s+/g, "-")}-${tier.name.toLowerCase().replace(/\s+/g, "-")}`,
          redirectURL: window.location.href,
          serviceName: `${serviceTitle} - ${tier.name}`,
          price: tier.price,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create checkout session");
      }

      const { url } = await response.json();
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert("Error processing payment. Please try again.");
    }
  };

  return {
    processingPlan,
    processingCart,
    showGuestForm,
    guestInfo,
    setGuestInfo,
    setShowGuestForm,
    handleGuestCheckout,
    handleCartCheckout,
    handleGuestCartCheckout,
    handlePlanPurchase,
    handleServicePurchase,
    handlePurchaseNow,
  };
}
