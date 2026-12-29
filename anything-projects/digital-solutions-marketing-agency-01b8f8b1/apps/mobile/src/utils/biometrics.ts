// @ts-nocheck
// Biometric authentication utilities
let LocalAuthentication;
let useState, useEffect;

try {
  LocalAuthentication = require("expo-local-authentication");
  const React = require("react");
  useState = React.useState;
  useEffect = React.useEffect;
} catch (error) {
  console.warn(
    "expo-local-authentication or React not available, using fallback",
  );
  LocalAuthentication = null;
  useState = () => [false, () => {}];
  useEffect = () => {};
}

import { secureStorage } from "./storage";

export class BiometricManager {
  constructor() {
    this.isAvailable = false;
    this.supportedTypes = [];
  }

  async initialize() {
    try {
      // Check if device supports biometric authentication
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        console.log("Device does not support biometric authentication");
        return false;
      }

      // Check if biometric records are enrolled
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        console.log("No biometric records are enrolled on this device");
        return false;
      }

      // Get supported authentication types
      this.supportedTypes =
        await LocalAuthentication.supportedAuthenticationTypesAsync();
      this.isAvailable = true;

      return true;
    } catch (error) {
      console.error("Failed to initialize biometric authentication:", error);
      return false;
    }
  }

  async authenticate(options = {}) {
    try {
      if (!this.isAvailable) {
        await this.initialize();
        if (!this.isAvailable) {
          return {
            success: false,
            error: "Biometric authentication not available",
          };
        }
      }

      const {
        promptMessage = "Authenticate to continue",
        cancelLabel = "Cancel",
        fallbackLabel = "Use Password",
        disableDeviceFallback = false,
      } = options;

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        cancelLabel,
        fallbackLabel,
        disableDeviceFallback,
      });

      if (result.success) {
        return { success: true };
      } else {
        return {
          success: false,
          error: result.error || "Authentication failed",
          warning: result.warning,
        };
      }
    } catch (error) {
      console.error("Biometric authentication error:", error);
      return { success: false, error: error.message };
    }
  }

  async authenticateForData(
    dataKey,
    promptMessage = "Authenticate to access data",
  ) {
    const authResult = await this.authenticate({ promptMessage });

    if (authResult.success) {
      try {
        const data = await secureStorage.get(dataKey);
        return { success: true, data };
      } catch (error) {
        return { success: false, error: "Failed to retrieve data" };
      }
    }

    return authResult;
  }

  async storeSecureData(
    key,
    data,
    promptMessage = "Authenticate to store data",
  ) {
    const authResult = await this.authenticate({ promptMessage });

    if (authResult.success) {
      try {
        await secureStorage.set(key, data);
        return { success: true };
      } catch (error) {
        return { success: false, error: "Failed to store data" };
      }
    }

    return authResult;
  }

  getSupportedTypes() {
    const types = [];

    if (
      this.supportedTypes.includes(
        LocalAuthentication.AuthenticationType.FINGERPRINT,
      )
    ) {
      types.push("fingerprint");
    }
    if (
      this.supportedTypes.includes(
        LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION,
      )
    ) {
      types.push("face");
    }
    if (
      this.supportedTypes.includes(LocalAuthentication.AuthenticationType.IRIS)
    ) {
      types.push("iris");
    }

    return types;
  }

  getDisplayName() {
    const types = this.getSupportedTypes();

    if (types.includes("face")) {
      return "Face ID";
    } else if (types.includes("fingerprint")) {
      return "Touch ID";
    } else if (types.includes("iris")) {
      return "Iris Recognition";
    } else {
      return "Biometric Authentication";
    }
  }

  async isEnabledForApp() {
    try {
      const enabled = await secureStorage.get("biometric_enabled");
      return enabled === true;
    } catch (error) {
      return false;
    }
  }

  async enableForApp() {
    try {
      await secureStorage.set("biometric_enabled", true);
      return true;
    } catch (error) {
      console.error("Failed to enable biometric auth:", error);
      return false;
    }
  }

  async disableForApp() {
    try {
      await secureStorage.remove("biometric_enabled");
      return true;
    } catch (error) {
      console.error("Failed to disable biometric auth:", error);
      return false;
    }
  }
}

// Create singleton instance
export const biometricManager = new BiometricManager();

// React hook for biometric authentication
export const useBiometrics = () => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [supportedTypes, setSupportedTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initialize = async () => {
      setLoading(true);

      const available = await biometricManager.initialize();
      setIsAvailable(available);

      if (available) {
        setSupportedTypes(biometricManager.getSupportedTypes());
        const enabled = await biometricManager.isEnabledForApp();
        setIsEnabled(enabled);
      }

      setLoading(false);
    };

    initialize();
  }, []);

  const enable = async () => {
    const success = await biometricManager.enableForApp();
    if (success) {
      setIsEnabled(true);
    }
    return success;
  };

  const disable = async () => {
    const success = await biometricManager.disableForApp();
    if (success) {
      setIsEnabled(false);
    }
    return success;
  };

  const authenticate = async (options) => {
    return biometricManager.authenticate(options);
  };

  return {
    isAvailable,
    isEnabled,
    supportedTypes,
    loading,
    displayName: biometricManager.getDisplayName(),
    enable,
    disable,
    authenticate,
  };
};

export default biometricManager;
