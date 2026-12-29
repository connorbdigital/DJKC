// @ts-nocheck
"use client";
import { useState, useEffect, useRef } from "react";
import { useCheckoutForm } from "@/hooks/useCheckoutForm";
import { useCheckoutSubmit } from "@/hooks/useCheckoutSubmit";
import { CheckoutHeader } from "./CheckoutHeader";
import { OrderSummary } from "./OrderSummary";
import { PaymentPlanModal } from "./PaymentPlanModal";
import { SelectedPaymentPlanDisplay } from "./SelectedPaymentPlanDisplay";
import { TermsAgreement } from "./TermsAgreement";
import { SubmitButton } from "./SubmitButton";
import {
  ContactInformationSection,
  BillingInformationSection,
  ProjectRequirementsSection,
  PaymentMethodSection,
} from "./CheckoutFormSections";

export function ServiceCheckout({ item, isOpen, onClose, onSubmit }) {
  const { formData, errors, handleInputChange, validateForm } =
    useCheckoutForm();
  const [selectedPaymentPlan, setSelectedPaymentPlan] = useState(null);
  const [showPaymentPlans, setShowPaymentPlans] = useState(false);
  const { isSubmitting, submitOrder } = useCheckoutSubmit(
    item,
    formData,
    selectedPaymentPlan,
    onSubmit,
  );

  // Add ref to track if we should auto-submit after plan selection
  const shouldAutoSubmitRef = useRef(false);

  // Auto-submit when payment plan is selected (after form was validated)
  useEffect(() => {
    if (selectedPaymentPlan && shouldAutoSubmitRef.current) {
      console.log("Auto-submitting after payment plan selection");
      shouldAutoSubmitRef.current = false;
      submitOrder();
    }
  }, [selectedPaymentPlan]);

  // Debug logging
  useEffect(() => {
    console.log("ServiceCheckout state:", {
      isOpen,
      item,
      showPaymentPlans,
      selectedPaymentPlan,
    });
  }, [isOpen, item, showPaymentPlans, selectedPaymentPlan]);

  if (!isOpen || !item) {
    console.log("ServiceCheckout not rendering:", { isOpen, item });
    return null;
  }

  console.log("ServiceCheckout rendering with item:", item);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Form submitted, validating...");

    if (!validateForm()) {
      console.log("Form validation failed");
      alert("Please fill in all required fields correctly.");
      return;
    }

    // Show payment plan selector before final checkout IF not already selected
    if (!selectedPaymentPlan) {
      console.log("No payment plan selected, showing payment plan modal");
      shouldAutoSubmitRef.current = true; // Set flag for auto-submit
      setShowPaymentPlans(true);
      return;
    }

    console.log("Submitting order with payment plan:", selectedPaymentPlan);
    await submitOrder();
  };

  const handleChangePlan = () => {
    console.log("Changing payment plan");
    setSelectedPaymentPlan(null);
    setShowPaymentPlans(true);
  };

  return (
    <>
      {/* Main Checkout Form */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="absolute inset-0 bg-black/80 backdrop-blur-xs"
          onClick={onClose}
        />

        <div className="relative w-full max-w-7xl max-h-[95vh] overflow-y-auto bg-linear-to-br from-[#0a0a1e] via-[#1a1a3e] to-[#1a1245] border border-white/20 rounded-3xl shadow-2xl">
          <CheckoutHeader />

          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* Order Summary */}
              <div className="lg:col-span-1">
                <OrderSummary item={item} />
              </div>

              {/* Checkout Form */}
              <div className="lg:col-span-2">
                <form
                  onSubmit={handleSubmit}
                  data-checkout-form
                  className="space-y-10"
                >
                  <ContactInformationSection
                    formData={formData}
                    errors={errors}
                    onInputChange={handleInputChange}
                  />

                  <BillingInformationSection
                    formData={formData}
                    errors={errors}
                    onInputChange={handleInputChange}
                  />

                  <ProjectRequirementsSection
                    formData={formData}
                    errors={errors}
                    onInputChange={handleInputChange}
                  />

                  <PaymentMethodSection
                    formData={formData}
                    onInputChange={handleInputChange}
                  />

                  <SelectedPaymentPlanDisplay
                    selectedPaymentPlan={selectedPaymentPlan}
                    onChangePlan={handleChangePlan}
                  />

                  <TermsAgreement
                    formData={formData}
                    errors={errors}
                    onInputChange={handleInputChange}
                  />

                  <SubmitButton
                    isSubmitting={isSubmitting}
                    hasSelectedPaymentPlan={!!selectedPaymentPlan}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Plan Modal - Shows on top when triggered */}
      {showPaymentPlans && (
        <PaymentPlanModal
          item={item}
          onSelect={(plan) => {
            console.log("Payment plan selected:", plan);
            setSelectedPaymentPlan(plan);
            setShowPaymentPlans(false);
            // Auto-submit will be triggered by useEffect
          }}
          onClose={() => {
            console.log("Payment plan modal closed without selection");
            shouldAutoSubmitRef.current = false; // Cancel auto-submit
            setShowPaymentPlans(false);
          }}
        />
      )}
    </>
  );
}
