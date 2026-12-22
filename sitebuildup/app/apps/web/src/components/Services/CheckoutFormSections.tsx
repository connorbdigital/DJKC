// @ts-nocheck
"use client";
import { User, MapPin, Package, CreditCard } from "lucide-react";
import { FormSection } from "./FormSection";
import { FormField } from "./FormField";
import { PaymentMethodOption } from "./PaymentMethodOption";

export function ContactInformationSection({ formData, errors, onInputChange }) {
  return (
    <FormSection title="Contact Information" icon={User}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          label="First Name"
          type="text"
          value={formData.firstName}
          onChange={(e) => onInputChange("firstName", e.target.value)}
          error={errors.firstName}
          required
        />
        <FormField
          label="Last Name"
          type="text"
          value={formData.lastName}
          onChange={(e) => onInputChange("lastName", e.target.value)}
          error={errors.lastName}
          required
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          label="Business Email"
          type="email"
          value={formData.email}
          onChange={(e) => onInputChange("email", e.target.value)}
          error={errors.email}
          required
        />
        <FormField
          label="Phone Number"
          type="tel"
          value={formData.phone}
          onChange={(e) => onInputChange("phone", e.target.value)}
          error={errors.phone}
          required
        />
      </div>
      <FormField
        label="Company Name"
        type="text"
        value={formData.company}
        onChange={(e) => onInputChange("company", e.target.value)}
        placeholder="Your company or organization name"
      />
    </FormSection>
  );
}

export function BillingInformationSection({ formData, errors, onInputChange }) {
  return (
    <FormSection title="Billing Information" icon={MapPin}>
      <FormField
        label="Business Address"
        type="text"
        value={formData.address}
        onChange={(e) => onInputChange("address", e.target.value)}
        placeholder="Street address"
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <FormField
          label="City"
          type="text"
          value={formData.city}
          onChange={(e) => onInputChange("city", e.target.value)}
        />
        <FormField
          label="Postcode"
          type="text"
          value={formData.postcode}
          onChange={(e) => onInputChange("postcode", e.target.value)}
        />
        <FormField
          label="Country"
          type="select"
          value={formData.country}
          onChange={(e) => onInputChange("country", e.target.value)}
          options={[
            { value: "United Kingdom", label: "United Kingdom" },
            { value: "Ireland", label: "Ireland" },
            { value: "Other", label: "Other" },
          ]}
        />
      </div>
    </FormSection>
  );
}

export function ProjectRequirementsSection({
  formData,
  errors,
  onInputChange,
}) {
  return (
    <FormSection title="Project Requirements" icon={Package}>
      <FormField
        label="Project Description & Goals"
        type="textarea"
        value={formData.projectDescription}
        onChange={(e) => onInputChange("projectDescription", e.target.value)}
        error={errors.projectDescription}
        placeholder="Please describe your project goals, target audience, key requirements, and any specific features you need..."
        required
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          label="Preferred Start Date"
          type="date"
          value={formData.startDate}
          onChange={(e) => onInputChange("startDate", e.target.value)}
          min={new Date().toISOString().split("T")[0]}
        />
        <FormField
          label="Special Requirements"
          type="text"
          value={formData.requirements}
          onChange={(e) => onInputChange("requirements", e.target.value)}
          placeholder="Compliance needs, integrations, etc."
        />
      </div>
    </FormSection>
  );
}

export function PaymentMethodSection({ formData, onInputChange }) {
  return (
    <FormSection title="Payment Method" icon={CreditCard}>
      <div className="space-y-4">
        <PaymentMethodOption
          id="stripe"
          title="Secure Online Payment"
          description="Pay immediately with credit/debit card via Stripe (Recommended)"
          isSelected={formData.paymentMethod === "stripe"}
          onSelect={() => onInputChange("paymentMethod", "stripe")}
        />
        <PaymentMethodOption
          id="invoice"
          title="Enterprise Invoice"
          description="We'll send a professional invoice for bank transfer payment"
          isSelected={formData.paymentMethod === "invoice"}
          onSelect={() => onInputChange("paymentMethod", "invoice")}
        />
      </div>
    </FormSection>
  );
}
