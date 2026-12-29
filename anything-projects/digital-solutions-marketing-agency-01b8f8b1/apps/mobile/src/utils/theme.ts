// @ts-nocheck
import { useState, useEffect } from "react";
import { Appearance } from "react-native";
import { storage } from "./storage";

// Define color schemes
export const lightTheme = {
  colors: {
    primary: "#9333EA",
    primaryDark: "#7C3AED",
    secondary: "#4F46E5",
    secondaryDark: "#3730A3",
    background: "#FFFFFF",
    surface: "#F8FAFC",
    card: "#FFFFFF",
    text: "#1F2937",
    textSecondary: "#6B7280",
    textMuted: "#9CA3AF",
    border: "#E5E7EB",
    borderLight: "#F3F4F6",
    success: "#10B981",
    successLight: "#D1FAE5",
    warning: "#F59E0B",
    warningLight: "#FEF3C7",
    error: "#EF4444",
    errorLight: "#FEE2E2",
    info: "#3B82F6",
    infoLight: "#DBEAFE",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 6,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  shadows: {
    sm: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    lg: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
  },
};

export const darkTheme = {
  colors: {
    primary: "#A855F7",
    primaryDark: "#9333EA",
    secondary: "#6366F1",
    secondaryDark: "#4F46E5",
    background: "#0F0F23",
    surface: "#1A1B3A",
    card: "#232449",
    text: "#F9FAFB",
    textSecondary: "#D1D5DB",
    textMuted: "#9CA3AF",
    border: "#374151",
    borderLight: "#4B5563",
    success: "#34D399",
    successLight: "#065F46",
    warning: "#FBBF24",
    warningLight: "#92400E",
    error: "#F87171",
    errorLight: "#991B1B",
    info: "#60A5FA",
    infoLight: "#1E3A8A",
  },
  spacing: lightTheme.spacing,
  borderRadius: lightTheme.borderRadius,
  shadows: {
    sm: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.3,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 4,
      elevation: 2,
    },
    lg: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.5,
      shadowRadius: 8,
      elevation: 4,
    },
  },
};

export const themes = {
  light: lightTheme,
  dark: darkTheme,
};

class ThemeManager {
  constructor() {
    this.theme = lightTheme;
    this.colorScheme = "light";
    this.isSystemTheme = true;
    this.listeners = [];
  }

  async initialize() {
    try {
      // Get saved preferences
      const savedScheme = await storage.get("color_scheme");
      const isSystemTheme = await storage.get("use_system_theme");

      this.isSystemTheme = isSystemTheme !== false; // Default to true

      if (this.isSystemTheme) {
        // Use system theme
        this.colorScheme = Appearance.getColorScheme() || "light";

        // Listen for system theme changes
        this.systemListener = Appearance.addChangeListener(
          ({ colorScheme }) => {
            this.setColorScheme(colorScheme || "light");
          },
        );
      } else if (savedScheme) {
        // Use saved theme preference
        this.colorScheme = savedScheme;
      }

      this.theme = themes[this.colorScheme];
      this.notifyListeners();
    } catch (error) {
      console.error("Failed to initialize theme:", error);
      // Fallback to light theme
      this.theme = lightTheme;
      this.colorScheme = "light";
    }
  }

  setColorScheme(scheme) {
    if (scheme !== this.colorScheme) {
      this.colorScheme = scheme;
      this.theme = themes[scheme];
      this.notifyListeners();

      // Save preference if not using system theme
      if (!this.isSystemTheme) {
        storage.set("color_scheme", scheme);
      }
    }
  }

  async setSystemTheme(useSystem) {
    this.isSystemTheme = useSystem;
    await storage.set("use_system_theme", useSystem);

    if (useSystem) {
      // Switch to system theme
      const systemScheme = Appearance.getColorScheme() || "light";
      this.setColorScheme(systemScheme);

      // Start listening to system changes
      if (!this.systemListener) {
        this.systemListener = Appearance.addChangeListener(
          ({ colorScheme }) => {
            this.setColorScheme(colorScheme || "light");
          },
        );
      }
    } else {
      // Stop listening to system changes
      if (this.systemListener) {
        this.systemListener.remove();
        this.systemListener = null;
      }
    }
  }

  addListener(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(
        (listener) => listener !== callback,
      );
    };
  }

  notifyListeners() {
    this.listeners.forEach((callback) => {
      try {
        callback(this.theme, this.colorScheme);
      } catch (error) {
        console.error("Theme listener error:", error);
      }
    });
  }

  getTheme() {
    return this.theme;
  }

  getColorScheme() {
    return this.colorScheme;
  }

  isUsingSystemTheme() {
    return this.isSystemTheme;
  }

  // Helper methods for common styling patterns
  createStyle(styleFunction) {
    return styleFunction(this.theme);
  }

  // Utility methods for dynamic styling
  elevatedCard(elevation = "md") {
    return {
      backgroundColor: this.theme.colors.card,
      borderRadius: this.theme.borderRadius.lg,
      ...this.theme.shadows[elevation],
    };
  }

  gradientButton() {
    return {
      backgroundColor: this.theme.colors.primary,
      borderRadius: this.theme.borderRadius.md,
      paddingHorizontal: this.theme.spacing.lg,
      paddingVertical: this.theme.spacing.md,
    };
  }

  inputField() {
    return {
      backgroundColor: this.theme.colors.surface,
      borderColor: this.theme.colors.border,
      borderWidth: 1,
      borderRadius: this.theme.borderRadius.md,
      paddingHorizontal: this.theme.spacing.md,
      paddingVertical: this.theme.spacing.sm,
      color: this.theme.colors.text,
    };
  }
}

// Create singleton instance
export const themeManager = new ThemeManager();

// React hook for theme management
export const useTheme = () => {
  const [theme, setTheme] = useState(themeManager.getTheme());
  const [colorScheme, setColorScheme] = useState(themeManager.getColorScheme());
  const [isSystemTheme, setIsSystemTheme] = useState(
    themeManager.isUsingSystemTheme(),
  );

  useEffect(() => {
    // Initialize theme manager
    themeManager.initialize();

    // Listen for theme changes
    const unsubscribe = themeManager.addListener((newTheme, newScheme) => {
      setTheme(newTheme);
      setColorScheme(newScheme);
      setIsSystemTheme(themeManager.isUsingSystemTheme());
    });

    return unsubscribe;
  }, []);

  const toggleTheme = () => {
    const newScheme = colorScheme === "light" ? "dark" : "light";
    themeManager.setColorScheme(newScheme);
  };

  const setSystemTheme = (useSystem) => {
    themeManager.setSystemTheme(useSystem);
  };

  const setManualTheme = (scheme) => {
    themeManager.setSystemTheme(false);
    themeManager.setColorScheme(scheme);
  };

  return {
    theme,
    colorScheme,
    isSystemTheme,
    isDark: colorScheme === "dark",
    toggleTheme,
    setSystemTheme,
    setManualTheme,
    // Utility methods
    elevatedCard: themeManager.elevatedCard.bind(themeManager),
    gradientButton: themeManager.gradientButton.bind(themeManager),
    inputField: themeManager.inputField.bind(themeManager),
  };
};

export default themeManager;
