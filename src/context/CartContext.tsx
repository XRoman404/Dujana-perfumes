"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  useEffect,
  type ReactNode,
} from "react";
import { fetchCatalogProducts } from "@/lib/supabase";
import { perfumes as fallbackPerfumes } from "@/data/perfumes";
import type { CartItem, Perfume, SizeOption } from "@/types/perfume";

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isCartOpen: boolean;
  catalog: Perfume[];
  addItem: (perfumeId: string, size: SizeOption) => void;
  removeItem: (perfumeId: string, size: SizeOption) => void;
  updateQuantity: (perfumeId: string, size: SizeOption, quantity: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "abu-dujana-cart";
const sizes: SizeOption[] = ["50ml", "100ml", "12ml Attar"];
const emptyCart: CartItem[] = [];
let cartItems: CartItem[] = emptyCart;
let cartInitialized = false;
const cartListeners = new Set<() => void>();

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.perfumeId === "string" &&
    typeof item.size === "string" &&
    sizes.includes(item.size as SizeOption) &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );
}

function getCartSnapshot() {
  if (typeof window === "undefined") return emptyCart;
  if (!cartInitialized) {
    cartInitialized = true;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every(isCartItem)) {
          cartItems = parsed;
        } else {
          console.error("Saved cart data is invalid and was ignored.");
        }
      }
    } catch (error) {
      console.error("Unable to read the saved cart.", error);
    }
  }
  return cartItems;
}

function getServerCartSnapshot() {
  return emptyCart;
}

function subscribeToCart(listener: () => void) {
  cartListeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    try {
      const parsed: unknown = event.newValue ? JSON.parse(event.newValue) : [];
      if (Array.isArray(parsed) && parsed.every(isCartItem)) {
        cartItems = parsed;
        listener();
      } else {
        console.error("Updated saved cart data is invalid and was ignored.");
      }
    } catch (error) {
      console.error("Unable to read the updated saved cart.", error);
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    cartListeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function updateCartItems(
  updater: (items: CartItem[]) => CartItem[],
) {
  cartItems = updater(getCartSnapshot());
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
  } catch (error) {
    console.error("Unable to save the cart.", error);
  }
  cartListeners.forEach((listener) => listener());
}

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [catalog, setCatalog] = useState<Perfume[]>(fallbackPerfumes);

  useEffect(() => {
    let active = true;
    fetchCatalogProducts().then((products) => {
      if (active) setCatalog(products);
    });
    return () => {
      active = false;
    };
  }, []);

  const addItem = useCallback((perfumeId: string, size: SizeOption) => {
    updateCartItems((current) => {
      const match = current.find(
        (item) => item.perfumeId === perfumeId && item.size === size,
      );
      if (match) {
        return current.map((item) =>
          item === match ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...current, { perfumeId, size, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((perfumeId: string, size: SizeOption) => {
    updateCartItems((current) =>
      current.filter(
        (item) => item.perfumeId !== perfumeId || item.size !== size,
      ),
    );
  }, []);

  const updateQuantity = useCallback(
    (perfumeId: string, size: SizeOption, quantity: number) => {
      if (quantity < 1) {
        removeItem(perfumeId, size);
        return;
      }
      updateCartItems((current) =>
        current.map((item) =>
          item.perfumeId === perfumeId && item.size === size
            ? { ...item, quantity }
            : item,
        ),
      );
    },
    [removeItem],
  );

  const clearCart = useCallback(() => updateCartItems(() => []), []);
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => {
    const perfume = catalog.find((entry) => entry.id === item.perfumeId);
    return total + (perfume ? perfume.prices[item.size] * item.quantity : 0);
  }, 0);

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      isCartOpen,
      catalog,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
    }),
    [
      items,
      itemCount,
      subtotal,
      isCartOpen,
      catalog,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return context;
}
