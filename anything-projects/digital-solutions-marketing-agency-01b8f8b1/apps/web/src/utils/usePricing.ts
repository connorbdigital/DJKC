// @ts-nocheck
"use client";
import { useState, useEffect } from 'react';

export default function usePricing() {
  const [userLocation, setUserLocation] = useState(null);
  const [currency, setCurrency] = useState('USD');
  const [exchangeRate, setExchangeRate] = useState(1);
  const [loading, setLoading] = useState(true);

  // Currency settings
  const currencies = {
    USD: { symbol: '$', rate: 1, name: 'USD' },
    GBP: { symbol: '£', rate: 0.79, name: 'GBP' }, // Approximate exchange rate
    EUR: { symbol: '€', rate: 0.85, name: 'EUR' },
    CAD: { symbol: 'C$', rate: 1.25, name: 'CAD' },
    AUD: { symbol: 'A$', rate: 1.35, name: 'AUD' }
  };

  useEffect(() => {
    detectUserLocation();
  }, []);

  const detectUserLocation = async () => {
    try {
      // Try to get location from IP-based geolocation service
      const response = await fetch('https://ipapi.co/json/');
      const data = await response.json();
      
      setUserLocation(data);
      
      // Set currency based on country
      const countryToCurrency = {
        'GB': 'GBP', // United Kingdom
        'US': 'USD', // United States
        'CA': 'CAD', // Canada
        'AU': 'AUD', // Australia
        'DE': 'EUR', // Germany
        'FR': 'EUR', // France
        'IT': 'EUR', // Italy
        'ES': 'EUR', // Spain
        'NL': 'EUR', // Netherlands
        // Add more countries as needed
      };

      const detectedCurrency = countryToCurrency[data.country_code] || 'USD';
      setCurrency(detectedCurrency);
      setExchangeRate(currencies[detectedCurrency]?.rate || 1);
      
    } catch (error) {
      console.error('Error detecting location:', error);
      // Fallback to USD if detection fails
      setCurrency('USD');
      setExchangeRate(1);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (usdPrice) => {
    // Remove currency symbol and convert to number
    const numericPrice = parseFloat(usdPrice.replace(/[$,]/g, ''));
    const convertedPrice = numericPrice * exchangeRate;
    const currencyInfo = currencies[currency];
    
    // Format the price with appropriate currency symbol
    return `${currencyInfo.symbol}${Math.round(convertedPrice).toLocaleString()}`;
  };

  const changeCurrency = (newCurrency) => {
    setCurrency(newCurrency);
    setExchangeRate(currencies[newCurrency]?.rate || 1);
  };

  return {
    userLocation,
    currency,
    currencies,
    formatPrice,
    changeCurrency,
    loading
  };
}