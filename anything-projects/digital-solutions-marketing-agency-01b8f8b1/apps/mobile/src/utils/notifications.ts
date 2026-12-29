// @ts-nocheck
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { useState, useEffect } from "react";
import { storage } from "./storage";

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export class NotificationManager {
  constructor() {
    this.token = null;
    this.isInitialized = false;
  }

  async initialize() {
    if (this.isInitialized) return;

    try {
      // Set up notification channel for Android
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
          name: "Default",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#9333EA",
        });

        // Create additional channels for different types
        await Notifications.setNotificationChannelAsync("messages", {
          name: "Messages",
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 100, 200, 100],
          sound: "default",
        });

        await Notifications.setNotificationChannelAsync("updates", {
          name: "Project Updates",
          importance: Notifications.AndroidImportance.DEFAULT,
          vibrationPattern: [0, 200],
        });

        await Notifications.setNotificationChannelAsync("uploads", {
          name: "File Uploads",
          importance: Notifications.AndroidImportance.LOW,
        });
      }

      this.isInitialized = true;
    } catch (error) {
      console.error("Failed to initialize notifications:", error);
    }
  }

  async requestPermissions() {
    try {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        return { granted: false, token: null };
      }

      // Get push token
      const projectId =
        Constants.expoConfig?.extra?.eas?.projectId ??
        Constants.expoConfig?.projectId;
      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId,
      });
      this.token = tokenData.data;

      // Store token locally
      await storage.set("push_token", this.token);

      return { granted: true, token: this.token };
    } catch (error) {
      console.error("Failed to get push token:", error);
      return { granted: false, token: null, error: error.message };
    }
  }

  async getToken() {
    if (this.token) return this.token;

    // Try to get from storage
    const storedToken = await storage.get("push_token");
    if (storedToken) {
      this.token = storedToken;
      return this.token;
    }

    // Request new token
    const result = await this.requestPermissions();
    return result.token;
  }

  async scheduleLocalNotification(options) {
    try {
      const {
        title,
        body,
        data = {},
        trigger = null,
        channelId = "default",
        sound = "default",
        badge = null,
        priority = "default",
      } = options;

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound,
          badge,
          priority:
            priority === "high"
              ? Notifications.AndroidImportance.HIGH
              : Notifications.AndroidImportance.DEFAULT,
          channelId,
        },
        trigger,
      });

      return notificationId;
    } catch (error) {
      console.error("Failed to schedule notification:", error);
      return null;
    }
  }

  async showInstantNotification(title, body, data = {}, channelId = "default") {
    return this.scheduleLocalNotification({
      title,
      body,
      data,
      channelId,
      trigger: null, // Show immediately
    });
  }

  async scheduleDelayedNotification(title, body, delaySeconds, data = {}) {
    return this.scheduleLocalNotification({
      title,
      body,
      data,
      trigger: { seconds: delaySeconds },
    });
  }

  async cancelNotification(notificationId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      return true;
    } catch (error) {
      console.error("Failed to cancel notification:", error);
      return false;
    }
  }

  async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      return true;
    } catch (error) {
      console.error("Failed to cancel all notifications:", error);
      return false;
    }
  }

  async getBadgeCount() {
    try {
      return await Notifications.getBadgeCountAsync();
    } catch (error) {
      console.error("Failed to get badge count:", error);
      return 0;
    }
  }

  async setBadgeCount(count) {
    try {
      await Notifications.setBadgeCountAsync(count);
      return true;
    } catch (error) {
      console.error("Failed to set badge count:", error);
      return false;
    }
  }

  async clearBadge() {
    return this.setBadgeCount(0);
  }

  // High-level notification methods for common scenarios
  async notifyFileUploadComplete(fileName) {
    return this.showInstantNotification(
      "Upload Complete",
      `${fileName} has been uploaded successfully`,
      { type: "file_upload", fileName },
      "uploads",
    );
  }

  async notifyFileUploadFailed(fileName, error) {
    return this.showInstantNotification(
      "Upload Failed",
      `Failed to upload ${fileName}`,
      { type: "file_upload_error", fileName, error },
      "uploads",
    );
  }

  async notifyNewMessage(senderName, message) {
    return this.showInstantNotification(
      `New message from ${senderName}`,
      message,
      { type: "new_message", senderName },
      "messages",
    );
  }

  async notifyProjectUpdate(projectName, update) {
    return this.showInstantNotification(
      `Project Update: ${projectName}`,
      update,
      { type: "project_update", projectName },
      "updates",
    );
  }

  async notifyTaskAssigned(taskTitle, projectName) {
    return this.showInstantNotification(
      "New Task Assigned",
      `${taskTitle} in ${projectName}`,
      { type: "task_assigned", taskTitle, projectName },
      "updates",
    );
  }

  async notifyMeetingReminder(meetingTitle, minutesUntil) {
    return this.scheduleDelayedNotification(
      "Meeting Reminder",
      `${meetingTitle} starts in ${minutesUntil} minutes`,
      (minutesUntil - 5) * 60, // Remind 5 minutes before
      { type: "meeting_reminder", meetingTitle },
    );
  }

  async notifyOfflineSync(itemCount) {
    return this.showInstantNotification(
      "Sync Complete",
      `${itemCount} items synced while offline`,
      { type: "offline_sync", itemCount },
      "updates",
    );
  }

  // Register for push notifications with server
  async registerWithServer() {
    try {
      const token = await this.getToken();
      if (!token) return false;

      const response = await fetch("/api/notifications/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          platform: Platform.OS,
        }),
      });

      return response.ok;
    } catch (error) {
      console.error("Failed to register with server:", error);
      return false;
    }
  }

  // Listen for notification events
  addNotificationListener(callback) {
    return Notifications.addNotificationReceivedListener(callback);
  }

  addNotificationResponseListener(callback) {
    return Notifications.addNotificationResponseReceivedListener(callback);
  }

  removeNotificationListener(subscription) {
    if (subscription) {
      subscription.remove();
    }
  }
}

// Create singleton instance
export const notificationManager = new NotificationManager();

// Helper hooks and utilities
export const useNotifications = () => {
  const [isPermissionGranted, setIsPermissionGranted] = useState(false);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const setup = async () => {
      await notificationManager.initialize();
      const result = await notificationManager.requestPermissions();
      setIsPermissionGranted(result.granted);
      setToken(result.token);
    };

    setup();
  }, []);

  return {
    isPermissionGranted,
    token,
    showNotification:
      notificationManager.showInstantNotification.bind(notificationManager),
    scheduleNotification:
      notificationManager.scheduleDelayedNotification.bind(notificationManager),
    clearBadge: notificationManager.clearBadge.bind(notificationManager),
    setBadgeCount: notificationManager.setBadgeCount.bind(notificationManager),
  };
};

export default notificationManager;
