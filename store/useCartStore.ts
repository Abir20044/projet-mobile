import { create } from "zustand";

export interface CartItem {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
  quantity: number;
  sku?: string | number;
  oldPrice?: number | null;
  variant?: string | null;
  color?: string | null;
  size?: string | null;
}

type AddToCartOptions = {
  sku?: string | number;
  oldPrice?: number | null;
  variant?: string | null;
  color?: string | null;
  size?: string | null;
};

interface CartState {
  items: CartItem[];
  addToCart: (product: CartItem, options?: AddToCartOptions) => void;
  removeItem: (productId: number, variant?: string | null) => void; // Baisse la quantité
  deleteFromCart: (productId: number, variant?: string | null) => void; // Supprime complètement
  clearCart: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: [],

  addToCart: (product, options) => {
    set((state) => {
      const variantToMatch = options?.variant ?? product.variant ?? "Standard";
      const existing = state.items.find(
        (i) => i.id === product.id && i.variant === variantToMatch
      );

      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === product.id && i.variant === variantToMatch
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        };
      }

      const enriched: CartItem = {
        ...product,
        quantity: 1,
        sku: options?.sku ?? product.sku ?? product.id,
        oldPrice: options?.oldPrice ?? product.oldPrice ?? null,
        variant: variantToMatch,
        color: options?.color ?? product.color ?? null,
        size: options?.size ?? product.size ?? null,
      };

      return { items: [...state.items, enriched] };
    });
  },

  // ✅ Diminue la quantité de 1 (et supprime si on tombe à 0)
  removeItem: (productId, variant = "Standard") => {
    set((state) => ({
      items: state.items
        .map((i) =>
          i.id === productId && i.variant === variant
            ? { ...i, quantity: i.quantity - 1 }
            : i
        )
        .filter((i) => i.quantity > 0),
    }));
  },

  // ✅ Supprime directement l'article
  deleteFromCart: (productId, variant = "Standard") => {
    set((state) => ({
      items: state.items.filter(
        (i) => !(i.id === productId && i.variant === variant)
      ),
    }));
  },

  clearCart: () => set({ items: [] }),
}));