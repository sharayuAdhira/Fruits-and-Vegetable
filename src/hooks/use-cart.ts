'use client';

import * as React from 'react';
import { create } from 'zustand';
import { getCart, updateCart } from '@/lib/data';
import type { CartItem, Product } from '@/lib/types';
import { useUser } from '@/firebase';

interface CartState {
  items: CartItem[];
  isHydrated: boolean;
  userId: string | null;
  setUserId: (userId: string | null) => void;
  initializeCart: () => Promise<void>;
  addItem: (product: Product) => { success: boolean; message?: string };
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  _recalculateTotals: () => void;
}

const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isHydrated: false,
  userId: null,
  totalItems: 0,
  totalPrice: 0,

  setUserId: (userId: string | null) => {
    set({ userId, isHydrated: false, items: [] }); // Reset cart on user change
    get().initializeCart();
  },

  initializeCart: async () => {
    const userId = get().userId;
    if (!userId || get().isHydrated) return;
    try {
      const items = await getCart(userId);
      set({ items, isHydrated: true });
      get()._recalculateTotals();
    } catch (error) {
      console.error("Failed to initialize cart from Firestore:", error);
      set({ isHydrated: true }); // Mark as hydrated even on error
    }
  },

  addItem: (product) => {
    const currentItems = get().items;
    const existingItem = currentItems.find((item) => item.id === product.id);

    if (existingItem) {
        const updatedItems = currentItems.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
        set({ items: updatedItems });
    } else {
        set((state) => ({ items: [...state.items, { ...product, quantity: 1 }] }));
    }
    get()._recalculateTotals();
    return { success: true };
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== productId),
    }));
    get()._recalculateTotals();
  },

  updateQuantity: (productId, quantity) => {
    set((state) => {
      const updatedItems = state.items.map((item) => {
        if (item.id === productId) {
          const newQuantity = Math.max(0, quantity);
          if (newQuantity === 0) return null;
          return { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(Boolean) as CartItem[];
      return { items: updatedItems };
    });
    get()._recalculateTotals();
  },

  clearCart: () => {
    set({ items: [], totalItems: 0, totalPrice: 0 });
  },

  _recalculateTotals: () => {
    const items = get().items;
    const totalItems = items.reduce((total, item) => total + item.quantity, 0);
    const totalPrice = items.reduce((total, item) => total + item.price * item.quantity, 0);
    set({ totalItems, totalPrice });
  },
}));

export const useCart = () => {
  const { user, isLoading } = useUser();
  const {
    items,
    isHydrated,
    userId,
    setUserId,
    initializeCart,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice
  } = useCartStore();

  // Effect to set the user ID in the store once it's available
  React.useEffect(() => {
    if (!isLoading && user && user.uid !== userId) {
      setUserId(user.uid);
    } else if (!isLoading && !user && userId !== null) {
      setUserId(null); // Handle user logout
    }
  }, [user, isLoading, userId, setUserId]);

  // Effect to initialize cart once user ID is set
  React.useEffect(() => {
    if (userId && !isHydrated) {
      initializeCart();
    }
  }, [userId, isHydrated, initializeCart]);
  
  // Effect to sync changes to DB
  React.useEffect(() => {
    if (isHydrated && userId) {
        updateCart(userId, items).catch(err => console.error("Failed to sync cart to DB", err));
    }
  }, [items, userId, isHydrated]);

  return {
    items,
    isHydrated,
    totalItems,
    totalPrice,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  };
};
