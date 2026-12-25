// @ts-nocheck
"use client";
import { useState } from "react";
import {
  createBundleCheckoutData,
  createServiceCheckoutData,
} from "@/utils/checkoutHelpers";

export function useCheckoutSubmit(
  item,
  formData,
  selectedPaymentPlan,
  onSubmit,
) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitOrder = async () => {
    setIsSubmitting(true);

    try {
      const orderData = {
        item,
        customer: formData,
        orderType: item.type || "service",
        paymentPlan: selectedPaymentPlan,
        timestamp: new Date().toISOString(),
      };

      // Submit to orders API first
      const orderResponse = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      if (!orderResponse.ok) {
        throw new Error(`HTTP error! status: ${orderResponse.status}`);
      }

      const orderResult = await orderResponse.json();

      if (!orderResult.success) {
        throw new Error(orderResult.message || "Failed to submit order");
      }

      // Call parent handler for UI updates
      await onSubmit(orderData);

      // Handle payment based on selected method
      if (formData.paymentMethod === "stripe") {
        await handleStripePayment(item, formData, selectedPaymentPlan);
      } else {
        handleInvoicePayment();
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert(
        `Payment processing error: ${error.message}. Please try again or contact support.`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStripePayment = async (item, formData, paymentPlan) => {
    let checkoutData;

    if (item.type === "bundle") {
      checkoutData = createBundleCheckoutData(item, formData);
    } else {
      checkoutData = createServiceCheckoutData(item, formData);
    }

    // Add payment plan details to checkout
    if (paymentPlan) {
      checkoutData.paymentPlan = {
        type: paymentPlan.type,
        price: paymentPlan.price,
        installments: paymentPlan.installments,
        savings: paymentPlan.savings,
      };

      // Override final total with payment plan price
      checkoutData.finalTotal = paymentPlan.price;

      // If it's a recurring payment, set payment mode
      if (paymentPlan.type === "monthly") {
        checkoutData.paymentMode = "recurring";
        checkoutData.interval = "month";
        checkoutData.intervalCount = 1;
      }
    }

    console.log("Sending checkout data to Stripe:", checkoutData);

    const checkoutResponse = await fetch("/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(checkoutData),
    });

    if (!checkoutResponse.ok) {
      const errorData = await checkoutResponse.text();
      console.error("Checkout response error:", errorData);
      throw new Error(
        `Failed to create checkout session: ${checkoutResponse.status}`,
      );
    }

    const checkoutResult = await checkoutResponse.json();

    if (checkoutResult.url) {
      // Redirect to Stripe checkout
      window.location.href = checkoutResult.url;
      return;
    } else {
      throw new Error("No checkout URL received");
    }
  };

  const handleInvoicePayment = () => {
    alert(
      "Order submitted successfully! You will receive an invoice within 24 hours. Our team will contact you to discuss project details and timeline.",
    );
  };

  return {
    isSubmitting,
    submitOrder,
  };
}
