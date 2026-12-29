// @ts-nocheck
import { storage } from "./storage";
import { Platform } from "react-native";
import { useEffect } from "react";

class AnalyticsManager {
  constructor() {
    this.sessionId = null;
    this.userId = null;
    this.events = [];
    this.sessionStartTime = Date.now();
    this.isEnabled = true;
    this.batchSize = 10;
    this.flushInterval = 30000; // 30 seconds
  }

  async initialize(userId = null) {
    try {
      // Generate session ID
      this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      this.userId = userId;
      this.sessionStartTime = Date.now();

      // Check if analytics is enabled
      const enabled = await storage.get("analytics_enabled");
      this.isEnabled = enabled !== false; // Default to true

      // Load any pending events
      const pendingEvents =
        (await storage.get("pending_analytics_events")) || [];
      this.events = pendingEvents;

      // Start auto-flush timer
      this.startAutoFlush();

      // Track session start
      this.trackEvent("session_start", {
        platform: Platform.OS,
        version: Platform.Version,
      });

      console.log("Analytics initialized with session:", this.sessionId);
    } catch (error) {
      console.error("Failed to initialize analytics:", error);
    }
  }

  startAutoFlush() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }

    this.flushTimer = setInterval(() => {
      this.flush();
    }, this.flushInterval);
  }

  stopAutoFlush() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
  }

  setUserId(userId) {
    this.userId = userId;
    this.trackEvent("user_identified", { userId });
  }

  async setEnabled(enabled) {
    this.isEnabled = enabled;
    await storage.set("analytics_enabled", enabled);

    if (!enabled) {
      // Clear pending events when disabled
      this.events = [];
      await storage.remove("pending_analytics_events");
      this.trackEvent("analytics_disabled");
    } else {
      this.trackEvent("analytics_enabled");
    }
  }

  trackEvent(eventName, properties = {}, context = {}) {
    if (!this.isEnabled) return;

    const event = {
      id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: eventName,
      properties: {
        ...properties,
        timestamp: Date.now(),
        sessionId: this.sessionId,
        userId: this.userId,
        platform: Platform.OS,
        platformVersion: Platform.Version,
      },
      context: {
        sessionStartTime: this.sessionStartTime,
        sessionDuration: Date.now() - this.sessionStartTime,
        ...context,
      },
    };

    this.events.push(event);

    // Auto-flush if batch size reached
    if (this.events.length >= this.batchSize) {
      this.flush();
    }

    // Save to storage for persistence
    this.persistEvents();
  }

  async persistEvents() {
    try {
      await storage.set("pending_analytics_events", this.events);
    } catch (error) {
      console.error("Failed to persist analytics events:", error);
    }
  }

  async flush() {
    if (!this.isEnabled || this.events.length === 0) return;

    const eventsToSend = [...this.events];
    this.events = [];

    try {
      const response = await fetch("/api/analytics/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          events: eventsToSend,
          sessionId: this.sessionId,
          userId: this.userId,
        }),
      });

      if (!response.ok) {
        // Re-add events back to queue if failed
        this.events = [...eventsToSend, ...this.events];
        console.error("Failed to send analytics events:", response.status);
      } else {
        // Clear persisted events on successful send
        await storage.remove("pending_analytics_events");
        console.log(
          `Successfully sent ${eventsToSend.length} analytics events`,
        );
      }
    } catch (error) {
      // Re-add events back to queue if network error
      this.events = [...eventsToSend, ...this.events];
      console.error("Network error sending analytics events:", error);
    }

    this.persistEvents();
  }

  // High-level tracking methods
  trackScreenView(screenName, properties = {}) {
    this.trackEvent("screen_view", {
      screenName,
      ...properties,
    });
  }

  trackUserAction(action, target, properties = {}) {
    this.trackEvent("user_action", {
      action,
      target,
      ...properties,
    });
  }

  trackFileUpload(
    fileName,
    fileSize,
    fileType,
    success = true,
    error = null,
    duration = null,
  ) {
    this.trackEvent("file_upload", {
      fileName,
      fileSize,
      fileType,
      success,
      error,
      duration,
    });
  }

  trackFileDownload(fileName, fileSize, fileType, success = true) {
    this.trackEvent("file_download", {
      fileName,
      fileSize,
      fileType,
      success,
    });
  }

  trackProjectView(projectId, projectName) {
    this.trackEvent("project_view", {
      projectId,
      projectName,
    });
  }

  trackMessageSent(conversationId, messageType = "text") {
    this.trackEvent("message_sent", {
      conversationId,
      messageType,
    });
  }

  trackNotificationInteraction(notificationId, action) {
    this.trackEvent("notification_interaction", {
      notificationId,
      action, // 'opened', 'dismissed', 'clicked'
    });
  }

  trackAppStateChange(previousState, newState) {
    this.trackEvent("app_state_change", {
      previousState,
      newState,
    });
  }

  trackError(error, context = {}) {
    this.trackEvent("error", {
      errorMessage: error.message || error.toString(),
      errorStack: error.stack,
      ...context,
    });
  }

  trackPerformance(operation, duration, metadata = {}) {
    this.trackEvent("performance", {
      operation,
      duration,
      ...metadata,
    });
  }

  trackFeatureUsage(featureName, usageType = "used") {
    this.trackEvent("feature_usage", {
      featureName,
      usageType, // 'used', 'discovered', 'completed'
    });
  }

  trackOfflineEvent(eventType, details = {}) {
    this.trackEvent("offline_event", {
      eventType,
      ...details,
    });
  }

  // Session management
  endSession() {
    this.trackEvent("session_end", {
      sessionDuration: Date.now() - this.sessionStartTime,
    });

    this.flush();
    this.stopAutoFlush();
  }

  // Get analytics data for display
  async getSessionStats() {
    const events = (await storage.get("analytics_session_stats")) || {};
    return {
      screenViews: events.screenViews || 0,
      userActions: events.userActions || 0,
      filesUploaded: events.filesUploaded || 0,
      messagesL: events.messagesSent || 0,
      sessionDuration: Date.now() - this.sessionStartTime,
      ...events,
    };
  }

  async updateSessionStats(statName, increment = 1) {
    const stats = await this.getSessionStats();
    stats[statName] = (stats[statName] || 0) + increment;
    await storage.set("analytics_session_stats", stats);
  }
}

// Create singleton instance
export const analyticsManager = new AnalyticsManager();

// React hook for analytics
export const useAnalytics = () => {
  const trackScreen = (screenName, properties) => {
    analyticsManager.trackScreenView(screenName, properties);
  };

  const trackAction = (action, target, properties) => {
    analyticsManager.trackUserAction(action, target, properties);
  };

  const trackEvent = (eventName, properties) => {
    analyticsManager.trackEvent(eventName, properties);
  };

  return {
    trackScreen,
    trackAction,
    trackEvent,
    trackFileUpload: analyticsManager.trackFileUpload.bind(analyticsManager),
    trackProjectView: analyticsManager.trackProjectView.bind(analyticsManager),
    trackMessageSent: analyticsManager.trackMessageSent.bind(analyticsManager),
    trackError: analyticsManager.trackError.bind(analyticsManager),
    trackPerformance: analyticsManager.trackPerformance.bind(analyticsManager),
    trackFeatureUsage:
      analyticsManager.trackFeatureUsage.bind(analyticsManager),
  };
};

// Higher-order component for automatic screen tracking
export const withScreenTracking = (WrappedComponent, screenName) => {
  return (props) => {
    useEffect(() => {
      analyticsManager.trackScreenView(screenName, {
        timestamp: Date.now(),
      });
    }, []);

    return WrappedComponent(props);
  };
};

export default analyticsManager;
