// @ts-nocheck
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

// Regular storage for non-sensitive data
export const storage = {
  async get(key) {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Storage get error:', error);
      return null;
    }
  },

  async set(key, value) {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Storage set error:', error);
      return false;
    }
  },

  async remove(key) {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Storage remove error:', error);
      return false;
    }
  },

  async clear() {
    try {
      await AsyncStorage.clear();
      return true;
    } catch (error) {
      console.error('Storage clear error:', error);
      return false;
    }
  },

  async getMultiple(keys) {
    try {
      const pairs = await AsyncStorage.multiGet(keys);
      const result = {};
      pairs.forEach(([key, value]) => {
        result[key] = value ? JSON.parse(value) : null;
      });
      return result;
    } catch (error) {
      console.error('Storage getMultiple error:', error);
      return {};
    }
  },

  async setMultiple(keyValuePairs) {
    try {
      const pairs = keyValuePairs.map(([key, value]) => [key, JSON.stringify(value)]);
      await AsyncStorage.multiSet(pairs);
      return true;
    } catch (error) {
      console.error('Storage setMultiple error:', error);
      return false;
    }
  }
};

// Secure storage for sensitive data
export const secureStorage = {
  async get(key) {
    try {
      const value = await SecureStore.getItemAsync(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Secure storage get error:', error);
      return null;
    }
  },

  async set(key, value) {
    try {
      await SecureStore.setItemAsync(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Secure storage set error:', error);
      return false;
    }
  },

  async remove(key) {
    try {
      await SecureStore.deleteItemAsync(key);
      return true;
    } catch (error) {
      console.error('Secure storage remove error:', error);
      return false;
    }
  }
};

// Cache management
export const cache = {
  PREFIX: 'cache_',
  EXPIRY_PREFIX: 'cache_expiry_',

  async get(key) {
    try {
      const expiryKey = this.EXPIRY_PREFIX + key;
      const expiry = await AsyncStorage.getItem(expiryKey);
      
      if (expiry && Date.now() > parseInt(expiry)) {
        // Cache expired, remove it
        await this.remove(key);
        return null;
      }

      const value = await AsyncStorage.getItem(this.PREFIX + key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  },

  async set(key, value, ttlMinutes = 60) {
    try {
      const expiry = Date.now() + (ttlMinutes * 60 * 1000);
      await AsyncStorage.setItem(this.PREFIX + key, JSON.stringify(value));
      await AsyncStorage.setItem(this.EXPIRY_PREFIX + key, expiry.toString());
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  },

  async remove(key) {
    try {
      await AsyncStorage.removeItem(this.PREFIX + key);
      await AsyncStorage.removeItem(this.EXPIRY_PREFIX + key);
      return true;
    } catch (error) {
      console.error('Cache remove error:', error);
      return false;
    }
  },

  async clear() {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => 
        key.startsWith(this.PREFIX) || key.startsWith(this.EXPIRY_PREFIX)
      );
      await AsyncStorage.multiRemove(cacheKeys);
      return true;
    } catch (error) {
      console.error('Cache clear error:', error);
      return false;
    }
  }
};

// Offline queue for pending operations
export const offlineQueue = {
  QUEUE_KEY: 'offline_queue',

  async add(operation) {
    try {
      const queue = await this.getAll();
      const newOperation = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        ...operation
      };
      queue.push(newOperation);
      await storage.set(this.QUEUE_KEY, queue);
      return newOperation.id;
    } catch (error) {
      console.error('Offline queue add error:', error);
      return null;
    }
  },

  async getAll() {
    try {
      return (await storage.get(this.QUEUE_KEY)) || [];
    } catch (error) {
      console.error('Offline queue getAll error:', error);
      return [];
    }
  },

  async remove(operationId) {
    try {
      const queue = await this.getAll();
      const filteredQueue = queue.filter(op => op.id !== operationId);
      await storage.set(this.QUEUE_KEY, filteredQueue);
      return true;
    } catch (error) {
      console.error('Offline queue remove error:', error);
      return false;
    }
  },

  async clear() {
    try {
      await storage.remove(this.QUEUE_KEY);
      return true;
    } catch (error) {
      console.error('Offline queue clear error:', error);
      return false;
    }
  },

  async process(processor) {
    try {
      const queue = await this.getAll();
      const successful = [];
      
      for (const operation of queue) {
        try {
          await processor(operation);
          successful.push(operation.id);
        } catch (error) {
          console.error('Failed to process operation:', operation, error);
        }
      }

      // Remove successful operations
      for (const id of successful) {
        await this.remove(id);
      }

      return successful.length;
    } catch (error) {
      console.error('Offline queue process error:', error);
      return 0;
    }
  }
};