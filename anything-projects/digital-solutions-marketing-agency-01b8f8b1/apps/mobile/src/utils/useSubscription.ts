// @ts-nocheck
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert } from 'react-native';
import { create } from 'zustand';

const useSubscriptionStore = create((set, get) => ({
  status: null,
  loading: true,
  setStatus: (status) => set({ status }),
  setLoading: (loading) => set({ loading }),
  checkSubscription: async () => {
    if (get().loading === false) {
      return;
    }

    try {
      const response = await fetch('/api/payment-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();

      const isActive = data.status === 'active';
      set({ status: isActive, loading: false });
    } catch (error) {
      console.error('Error checking subscription:', error);
      set({ loading: false });
    }
  },
  refetchSubscription: async () => {
    set({ loading: true });

    try {
      const response = await fetch('/api/payment-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();

      const isActive = data.status === 'active';
      set({ status: isActive, loading: false });
    } catch (error) {
      console.error('Error refetching subscription:', error);
      set({ loading: false });
    }
  },
}));

export function useSubscription() {
  const { status, loading, checkSubscription, refetchSubscription } = useSubscriptionStore();
  const router = useRouter();

  const initiatePayment = React.useCallback(async (product, serviceName, price, redirectURL) => {
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product,
          serviceName,
          price,
          redirectURL: redirectURL || 'https://your-app-domain.com/',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get checkout link');
      }

      const { url } = await response.json();
      if (url) {
        router.push({
          pathname: '/stripe',
          params: { checkoutUrl: url },
        });
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Could not start the payment process. Please try again.', [
        { text: 'OK' },
      ]);
    }
  }, [router]);

  React.useEffect(() => {
    checkSubscription();
  }, [checkSubscription]);

  return {
    isSubscribed: status,
    data: status,
    loading,
    initiatePayment,
    refetchSubscription,
  };
}

export default useSubscription;