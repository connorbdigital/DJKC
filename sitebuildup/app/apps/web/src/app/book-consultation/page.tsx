// @ts-nocheck
"use client";

import React from "react";
import { services, budgetRanges } from "@/data/consultationServices";
import { useConsultationForm } from "@/hooks/useConsultationForm";
import { useCalendar } from "@/hooks/useCalendar";
import { BackgroundDecoration } from "@/components/BookConsultation/BackgroundDecoration";
import { ProgressSteps } from "@/components/BookConsultation/ProgressSteps";
import { ServiceSelection } from "@/components/BookConsultation/ServiceSelection";
import { DateTimeSelection } from "@/components/BookConsultation/DateTimeSelection";
import { PersonalInfoForm } from "@/components/BookConsultation/PersonalInfoForm";
import { ProjectDetailsForm } from "@/components/BookConsultation/ProjectDetailsForm";
import { NavigationButtons } from "@/components/BookConsultation/NavigationButtons";
import { SuccessMessage } from "@/components/BookConsultation/SuccessMessage";

export default function BookConsultationPage() {
  const {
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
  } = useConsultationForm();

  const {
    selectedDate,
    availableSlots,
    loadingSlots,
    currentMonth,
    generateCalendarDays,
    handleDateSelect: calendarDateSelect,
    goToPreviousMonth,
    goToNextMonth,
  } = useCalendar();

  const onDateSelect = (date) => {
    calendarDateSelect(date);
    if (date.isAvailable) {
      handleDateSelect(date.date.toISOString().split("T")[0]);
    }
  };

  if (isSubmitted) {
    return <SuccessMessage formData={formData} services={services} />;
  }

  const calendarDays = generateCalendarDays();

  return (
    <div className="min-h-screen bg-linear-to-br from-[#0f0f25] via-[#1a1a3e] to-[#0f0f25] pt-20">
      <BackgroundDecoration />

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Book Your Consultation
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Let's discuss your project in detail and create a custom solution
            for your business.
          </p>
        </div>

        <ProgressSteps currentStep={currentStep} />

        {/* Step Content */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
          {currentStep === 1 && (
            <ServiceSelection
              services={services}
              selectedServices={formData.services}
              onServiceSelect={handleServiceSelect}
            />
          )}

          {currentStep === 2 && (
            <DateTimeSelection
              currentMonth={currentMonth}
              calendarDays={calendarDays}
              selectedDate={selectedDate}
              availableSlots={availableSlots}
              loadingSlots={loadingSlots}
              selectedTime={formData.preferredTime}
              onDateSelect={onDateSelect}
              onTimeSelect={handleTimeSelect}
              onPreviousMonth={goToPreviousMonth}
              onNextMonth={goToNextMonth}
            />
          )}

          {currentStep === 3 && (
            <PersonalInfoForm
              formData={formData}
              budgetRanges={budgetRanges}
              onInputChange={handleInputChange}
              onBudgetSelect={handleBudgetSelect}
            />
          )}

          {currentStep === 4 && (
            <ProjectDetailsForm
              formData={formData}
              services={services}
              error={error}
              onInputChange={handleInputChange}
            />
          )}

          <NavigationButtons
            currentStep={currentStep}
            isSubmitting={isSubmitting}
            canProceed={canProceedToNextStep()}
            onPrevious={prevStep}
            onNext={nextStep}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}
