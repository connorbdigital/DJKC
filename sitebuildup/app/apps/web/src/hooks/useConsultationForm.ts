// @ts-nocheck
"use client";
import { useState } from "react";
import {
  trackFormSubmission,
  trackConsultationBooking,
  trackEvent,
  trackFirstParty,
} from "@/utils/analytics";

export function useConsultationForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    services: [],
    budget: "",
    message: "",
    preferredDate: "",
    preferredTime: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleServiceSelect = (serviceId, serviceName) => {
    setFormData((prev) => {
      const currentServices = prev.services || [];
      const isSelected = currentServices.some((s) => s.id === serviceId);

      let newServices;
      if (isSelected) {
        newServices = currentServices.filter((s) => s.id !== serviceId);
      } else {
        newServices = [
          ...currentServices,
          { id: serviceId, name: serviceName },
        ];
      }

      return {
        ...prev,
        services: newServices,
      };
    });

    trackEvent(
      "service_selected",
      "consultation_form",
      serviceName || serviceId,
      1,
    );
  };

  const handleBudgetSelect = (budgetLabel) => {
    setFormData((prev) => ({
      ...prev,
      budget: budgetLabel || "",
    }));
  };

  const handleDateSelect = (date) => {
    setFormData((prev) => ({
      ...prev,
      preferredDate: date,
      preferredTime: "",
    }));
  };

  const handleTimeSelect = (time) => {
    setFormData((prev) => ({
      ...prev,
      preferredTime: time,
    }));
  };

  const nextStep = () => {
    if (currentStep < 4) {
      trackEvent(
        "form_step_completed",
        "consultation_form",
        `step_${currentStep}`,
        currentStep,
      );
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceedToNextStep = () => {
    switch (currentStep) {
      case 1:
        return formData.services && formData.services.length > 0;
      case 2:
        return formData.preferredDate && formData.preferredTime;
      case 3:
        return formData.name && formData.email;
      default:
        return true;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    trackFirstParty("booking_started", {});

    try {
      // Convert services array to a service string for the API
      const serviceString =
        formData.services && formData.services.length > 0
          ? formData.services.map((s) => s.name || s.id).join(", ")
          : "";

      const submissionData = {
        ...formData,
        service: serviceString,
      };

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submissionData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit booking request");
      }

      trackConsultationBooking(serviceString, formData.budget);
      trackFirstParty("booking_completed", {});
      trackFormSubmission("consultation_booking", {
        service: serviceString,
        budget: formData.budget,
        hasMessage: !!formData.message,
        hasPhone: !!formData.phone,
        hasCompany: !!formData.company,
      });

      setIsSubmitted(true);
    } catch (err) {
      console.error("Error submitting booking:", err);
      trackEvent("form_submission_failed", "error", "consultation_booking", 1);
      setError(
        err.message ||
          "Failed to submit your booking request. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    currentStep,
    formData,
    isSubmitting,
    isSubmitted,
    error,
    handleInputChange,
    handleServiceSelect,
    handleBudgetSelect,
    handleDateSelect,
    handleTimeSelect,
    nextStep,
    prevStep,
    canProceedToNextStep,
    handleSubmit,
  };
}
