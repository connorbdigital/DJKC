// @ts-nocheck
"use client";
import { useState } from "react";
import { calculateDiscount } from "@/data/servicesData";

export function useCart() {
  const [cart, setCart] = useState([]);

  const addToCart = (service) => {
    const existingItem = cart.find((item) => item.id === service.id);
    if (existingItem) {
      updateCart(service, existingItem.quantity + 1);
    } else {
      const cartItem = {
        ...service,
        quantity: 1,
      };
      setCart([...cart, cartItem]);
    }
  };

  const updateCart = (service, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(service);
      return;
    }
    setCart(
      cart.map((item) =>
        item.id === service.id ? { ...item, quantity: newQuantity } : item,
      ),
    );
  };

  const removeFromCart = (service) => {
    setCart(cart.filter((item) => item.id !== service.id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getSubTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getTotalDiscount = () => {
    return calculateDiscount(cart);
  };

  const getFinalTotal = () => {
    return getSubTotal() - getTotalDiscount();
  };

  const getCartSummary = () => {
    const subtotal = getSubTotal();
    const discount = getTotalDiscount();
    const total = getFinalTotal();
    const savings = discount;

    return {
      subtotal,
      discount,
      total,
      savings,
      itemCount: getTotalItems(),
    };
  };

  return {
    cart,
    addToCart,
    updateCart,
    removeFromCart,
    clearCart,
    getTotalItems,
    getSubTotal,
    getTotalDiscount,
    getFinalTotal,
    getCartSummary,
  };
}
