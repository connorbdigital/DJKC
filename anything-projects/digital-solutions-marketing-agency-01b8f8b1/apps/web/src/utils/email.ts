// @ts-nocheck
/**
 * Email Marketing Integration Utilities
 *
 * This file provides utilities for integrating with email marketing platforms
 * like Mailchimp, ConvertKit, or SendGrid.
 */

// Newsletter Signup
export async function subscribeToNewsletter(email, name = "") {
  try {
    // Example: Mailchimp API integration
    const response = await exportFetch("/api/newsletter/subscribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        name,
        tags: ["website_signup"],
        timestamp: new Date().toISOString(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to subscribe");
    }

    return { success: true, data };
  } catch (error) {
    console.error("Newsletter subscription error:", error);
    return { success: false, error: error.message };
  }
}

// Send Welcome Email
export async function sendWelcomeEmail(email, name) {
  try {
    const response = await exportFetch("/api/email/welcome", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        name,
      }),
    });

    return await response.json();
  } catch (error) {
    console.error("Welcome email error:", error);
    return { success: false, error: error.message };
  }
}

// Send Lead Notification
export async function sendLeadNotification(leadData) {
  try {
    const response = await exportFetch("/api/email/lead-notification", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(leadData),
    });

    return await response.json();
  } catch (error) {
    console.error("Lead notification error:", error);
    return { success: false, error: error.message };
  }
}

// Track Email Event
export function trackEmailEvent(eventType, eventData) {
  // Log to analytics
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", "email_" + eventType, {
      event_category: "Email Marketing",
      ...eventData,
    });
  }

  // Console log for debugging
  console.log("📧 Email event tracked:", eventType, eventData);
}

// Example email templates
export const emailTemplates = {
  welcome: {
    subject: "Welcome to Pro Web Services! 🚀",
    preview: "Let's build something amazing together",
  },
  consultation_booked: {
    subject: "Your Consultation is Confirmed ✅",
    preview: "We're excited to discuss your project",
  },
  project_update: {
    subject: "Update on Your Project",
    preview: "Here's what's new",
  },
  payment_received: {
    subject: "Payment Received - Thank You! 💳",
    preview: "Your payment has been processed successfully",
  },
};

import { exportFetch as exportFetch } from "../lib/export-server-fetch";
