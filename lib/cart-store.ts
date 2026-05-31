"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/lib/cart-types";

type CartState = {
  items: CartItem[];
  addItem: (productId: string, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (productId, quantity = 1) =>
        set((state) => {
          const existing = state.items.find(
            (item) => item.product_id === productId
          );

          if (existing) {
            return {
              items: state.items.map((item) =>
                item.product_id === productId
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }
          return {
            items: [...state.items, { product_id: productId, quantity }],
          };
        }),
      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.product_id !== productId)
              : state.items.map((item) =>
                  item.product_id === productId ? { ...item, quantity } : item
                ),
        })),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.product_id !== productId),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "storepilot-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
