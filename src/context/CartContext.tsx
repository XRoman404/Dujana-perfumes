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
  addItem: (perfumeId: string, size: SizeOption, unitPrice: number) => void;
  removeItem: (perfumeId: string, size: SizeOption, unitPrice: number) => void;
  updateQuantity: (
    perfumeId: string,
    size: SizeOption,
    unitPrice: number,
    quantity: number,
  ) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "abu-dujana-cart";
const emptyCart: CartItem[] = [];
let cartItems: CartItem[] = emptyCart;
let cartInitialized = false;
const cartListeners = new Set<() => void>();

function parseCartItems(value: unknown): CartItem[] | null {
  if (!Array.isArray(value)) return null;

  const parsed: CartItem[] = [];
  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object") return null;
    const item = candidate as Record<string, unknown>;
    if (
      typeof item.perfumeId !== "string" ||
      typeof item.size !== "string" ||
      typeof item.quantity !== "number" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1
    ) {
      return null;
    }

    let unitPrice: number;
    if (item.unitPrice === undefined) {
      const fallbackPerfume = fallbackPerfumes.find(
        (perfume) => perfume.id === item.perfumeId,
      );
      const legacyPrice = fallbackPerfume?.prices[item.size];
      if (typeof legacyPrice !== "number" || legacyPrice <= 0) return null;
      unitPrice = legacyPrice;
    } else if (
      typeof item.unitPrice === "number" &&
      Number.isFinite(item.unitPrice) &&
      item.unitPrice > 0
    ) {
      unitPrice = item.unitPrice;
    } else {
      return null;
    }

    parsed.push({
      perfumeId: item.perfumeId,
      size: item.size,
      unitPrice,
      quantity: item.quantity,
    });
  }
  return parsed;
}

function getCartSnapshot() {
  if (typeof window === "undefined") return emptyCart;
  if (!cartInitialized) {
    cartInitialized = true;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = parseCartItems(JSON.parse(saved));
        if (parsed) {
          cartItems = parsed;
          if (JSON.stringify(parsed) !== saved) {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          }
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
      const parsed = parseCartItems(event.newValue ? JSON.parse(event.newValue) : []);
      if (parsed) {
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

  const addItem = useCallback((perfumeId: string, size: SizeOption, unitPrice: number) => {
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      throw new Error("Cart item price must be greater than zero.");
    }
    updateCartItems((current) => {
      const match = current.find(
        (item) =>
          item.perfumeId === perfumeId &&
          item.size === size &&
          item.unitPrice === unitPrice,
      );
      if (match) {
        return current.map((item) =>
          item === match ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...current, { perfumeId, size, unitPrice, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((perfumeId: string, size: SizeOption, unitPrice: number) => {
    updateCartItems((current) =>
      current.filter(
        (item) =>
          item.perfumeId !== perfumeId ||
          item.size !== size ||
          item.unitPrice !== unitPrice,
      ),
    );
  }, []);

  const updateQuantity = useCallback(
    (
      perfumeId: string,
      size: SizeOption,
      unitPrice: number,
      quantity: number,
    ) => {
      if (quantity < 1) {
        removeItem(perfumeId, size, unitPrice);
        return;
      }
      updateCartItems((current) =>
        current.map((item) =>
          item.perfumeId === perfumeId &&
          item.size === size &&
          item.unitPrice === unitPrice
            ? { ...item, quantity }
            : item,
        ),
      );
    },
    [removeItem],
  );

  const clearCart = useCallback(() => updateCartItems(() => []), []);
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );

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
