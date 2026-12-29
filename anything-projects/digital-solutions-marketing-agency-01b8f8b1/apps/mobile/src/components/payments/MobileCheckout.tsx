// @ts-nocheck
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { 
  CreditCard, 
  ShoppingCart, 
  X, 
  Check,
  AlertCircle
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import useUser from '@/utils/auth/useUser';

export default function MobileCheckout({ 
  visible, 
  onClose, 
  items = [], 
  paymentMode = "one-time",
  onPaymentSuccess 
}) {
  const insets = useSafeAreaInsets();
  const { data: user } = useUser();
  const [processing, setProcessing] = useState(false);
  const [guestInfo, setGuestInfo] = useState({ name: '', email: '' });
  const [showGuestForm, setShowGuestForm] = useState(!user);

  // Calculate totals
  const calculateTotals = () => {
    let subtotal = 0;
    let multiServiceDiscount = 0;
    let annualDiscount = 0;

    items.forEach(item => {
      const price = typeof item.price === 'string' 
        ? parseInt(item.price.replace(/[£,]/g, '')) 
        : item.price;
      
      if (item.period === 'monthly' && paymentMode === 'annual') {
        subtotal += price * item.quantity * 12;
      } else {
        subtotal += price * item.quantity;
      }
    });

    // Multi-service discount
    const serviceCount = items.reduce((total, item) => total + item.quantity, 0);
    if (serviceCount >= 2 && serviceCount < 4) {
      multiServiceDiscount = subtotal * 0.10;
    } else if (serviceCount >= 4 && serviceCount < 6) {
      multiServiceDiscount = subtotal * 0.15;
    } else if (serviceCount >= 6) {
      multiServiceDiscount = subtotal * 0.20;
    }

    // Annual payment discount
    const hasMonthlyServices = items.some(item => item.period === 'monthly');
    if (hasMonthlyServices && paymentMode === 'annual') {
      annualDiscount = subtotal * 0.15;
    }

    return { subtotal, multiServiceDiscount, annualDiscount, serviceCount };
  };

  const { subtotal, multiServiceDiscount, annualDiscount, serviceCount } = calculateTotals();
  const totalDiscount = multiServiceDiscount + annualDiscount;
  const finalTotal = Math.max(0, subtotal - totalDiscount);

  const handleCheckout = async () => {
    if (!user && (!guestInfo.name || !guestInfo.email)) {
      Alert.alert('Required Information', 'Please enter your name and email to continue.');
      return;
    }

    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Please add items to your cart before checking out.');
      return;
    }

    setProcessing(true);

    try {
      const checkoutData = {
        items: items.map(item => ({
          name: item.name,
          price: typeof item.price === 'string' 
            ? parseInt(item.price.replace(/[£,]/g, '')) 
            : item.price,
          quantity: item.quantity || 1,
          period: item.period || 'one-time',
          description: item.description
        })),
        paymentMode,
        subtotal,
        multiServiceDiscount,
        annualDiscount,
        finalTotal,
        redirectURL: `${process.env.EXPO_PUBLIC_APP_URL}/payment-success`,
        ...(guestInfo.email && { 
          guestEmail: guestInfo.email, 
          guestName: guestInfo.name 
        })
      };

      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(checkoutData)
      });

      if (!response.ok) {
        throw new Error('Failed to create checkout session');
      }

      const { url } = await response.json();
      
      if (url) {
        // Open Stripe Checkout in a web browser
        const { WebBrowser } = await import('expo-web-browser');
        
        const result = await WebBrowser.openBrowserAsync(url, {
          dismissButtonStyle: 'cancel',
          presentationStyle: 'pageSheet',
          controlsColor: '#9333EA'
        });

        if (result.type === 'dismiss') {
          // User closed the browser, check payment status
          // In a real app, you'd implement deep linking to handle success/cancel
          onPaymentSuccess && onPaymentSuccess();
          onClose();
        }
      }
    } catch (error) {
      console.error('Checkout error:', error);
      Alert.alert(
        'Payment Error', 
        'Sorry, there was an error processing your payment. Please try again.'
      );
    } finally {
      setProcessing(false);
    }
  };

  if (!visible) return null;

  return (
    <View style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      zIndex: 1000
    }}>
      <StatusBar style="light" />
      
      <View style={{
        flex: 1,
        backgroundColor: '#050510',
        marginTop: insets.top,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
      }}>
        {/* Header */}
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 20,
          borderBottomWidth: 1,
          borderBottomColor: 'rgba(255, 255, 255, 0.1)'
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{
              width: 40,
              height: 40,
              backgroundColor: '#9333EA',
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 12
            }}>
              <ShoppingCart size={20} color="white" />
            </View>
            <View>
              <Text style={{
                color: 'white',
                fontSize: 18,
                fontWeight: 'bold'
              }}>
                Checkout
              </Text>
              <Text style={{
                color: 'rgba(255, 255, 255, 0.6)',
                fontSize: 14
              }}>
                {items.length} item{items.length !== 1 ? 's' : ''}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={onClose}
            style={{
              width: 32,
              height: 32,
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={18} color="white" />
          </TouchableOpacity>
        </View>

        <ScrollView 
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Items List */}
          <View style={{ padding: 20 }}>
            <Text style={{
              color: 'white',
              fontSize: 16,
              fontWeight: '600',
              marginBottom: 16
            }}>
              Order Summary
            </Text>

            {items.map((item, index) => (
              <View
                key={index}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.1)'
                }}
              >
                <Text style={{
                  color: 'white',
                  fontSize: 16,
                  fontWeight: '600',
                  marginBottom: 4
                }}>
                  {item.name}
                </Text>
                <Text style={{
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontSize: 14,
                  marginBottom: 8
                }}>
                  {item.description}
                </Text>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <Text style={{
                    color: '#9333EA',
                    fontSize: 16,
                    fontWeight: 'bold'
                  }}>
                    £{typeof item.price === 'string' 
                      ? item.price.replace('£', '') 
                      : item.price.toLocaleString()}
                    {item.period && item.period !== 'one-time' && (
                      <Text style={{
                        color: 'rgba(255, 255, 255, 0.6)',
                        fontSize: 12
                      }}>
                        /{item.period}
                      </Text>
                    )}
                  </Text>
                  <Text style={{
                    color: 'rgba(255, 255, 255, 0.8)',
                    fontSize: 14
                  }}>
                    Qty: {item.quantity}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Guest Form */}
          {showGuestForm && !user && (
            <View style={{ padding: 20 }}>
              <Text style={{
                color: 'white',
                fontSize: 16,
                fontWeight: '600',
                marginBottom: 16
              }}>
                Contact Information
              </Text>

              <TextInput
                placeholder="Your Name"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={guestInfo.name}
                onChangeText={(text) => setGuestInfo(prev => ({ ...prev, name: text }))}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: 8,
                  padding: 12,
                  color: 'white',
                  marginBottom: 12,
                  fontSize: 16
                }}
              />

              <TextInput
                placeholder="Your Email"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={guestInfo.email}
                onChangeText={(text) => setGuestInfo(prev => ({ ...prev, email: text }))}
                keyboardType="email-address"
                autoCapitalize="none"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: 8,
                  padding: 12,
                  color: 'white',
                  fontSize: 16
                }}
              />
            </View>
          )}

          {/* Pricing Breakdown */}
          <View style={{ padding: 20 }}>
            <Text style={{
              color: 'white',
              fontSize: 16,
              fontWeight: '600',
              marginBottom: 16
            }}>
              Price Breakdown
            </Text>

            <View style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: 12,
              padding: 16,
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.1)'
            }}>
              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: 12
              }}>
                <Text style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  Subtotal
                </Text>
                <Text style={{ color: 'white', fontWeight: '600' }}>
                  £{subtotal.toLocaleString()}
                </Text>
              </View>

              {multiServiceDiscount > 0 && (
                <View style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginBottom: 12
                }}>
                  <Text style={{ color: '#10B981' }}>
                    Multi-Service Discount ({serviceCount}+ services)
                  </Text>
                  <Text style={{ color: '#10B981', fontWeight: '600' }}>
                    -£{multiServiceDiscount.toLocaleString()}
                  </Text>
                </View>
              )}

              {annualDiscount > 0 && (
                <View style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginBottom: 12
                }}>
                  <Text style={{ color: '#10B981' }}>
                    Annual Payment Discount
                  </Text>
                  <Text style={{ color: '#10B981', fontWeight: '600' }}>
                    -£{annualDiscount.toLocaleString()}
                  </Text>
                </View>
              )}

              <View style={{
                borderTopWidth: 1,
                borderTopColor: 'rgba(255, 255, 255, 0.1)',
                paddingTop: 12,
                flexDirection: 'row',
                justifyContent: 'space-between'
              }}>
                <Text style={{
                  color: 'white',
                  fontSize: 18,
                  fontWeight: 'bold'
                }}>
                  Total
                </Text>
                <Text style={{
                  color: 'white',
                  fontSize: 18,
                  fontWeight: 'bold'
                }}>
                  £{finalTotal.toLocaleString()}
                </Text>
              </View>

              {totalDiscount > 0 && (
                <Text style={{
                  color: '#10B981',
                  fontSize: 12,
                  textAlign: 'center',
                  marginTop: 8
                }}>
                  You saved £{totalDiscount.toLocaleString()}!
                </Text>
              )}
            </View>
          </View>
        </ScrollView>

        {/* Checkout Button */}
        <View style={{
          padding: 20,
          paddingBottom: insets.bottom + 20,
          borderTopWidth: 1,
          borderTopColor: 'rgba(255, 255, 255, 0.1)'
        }}>
          <TouchableOpacity
            onPress={handleCheckout}
            disabled={processing}
            style={{
              backgroundColor: processing ? '#7C3AED' : '#9333EA',
              borderRadius: 12,
              padding: 16,
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center'
            }}
          >
            {processing ? (
              <ActivityIndicator color="white" style={{ marginRight: 8 }} />
            ) : (
              <CreditCard size={20} color="white" style={{ marginRight: 8 }} />
            )}
            <Text style={{
              color: 'white',
              fontSize: 16,
              fontWeight: 'bold'
            }}>
              {processing ? 'Processing...' : 'Proceed to Payment'}
            </Text>
          </TouchableOpacity>

          {!user && (
            <Text style={{
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: 12,
              textAlign: 'center',
              marginTop: 12
            }}>
              No account needed - we'll create one for you after payment
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}