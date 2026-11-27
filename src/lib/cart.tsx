import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export type CartItem = {
  id: string;
  variant_id: string;
  product_id: string;
  name: string;
  image: string;
  size: number;
  price: number;
  quantity: number;
};

type Ctx = {
  items: CartItem[];
  add: (i: Omit<CartItem, "id" | "quantity">, qty?: number) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  subtotal: number;
  count: number;
  hydrated: boolean;
};

const CartCtx = createContext<Ctx | null>(null);

const KEY = "chero_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try { setItems(JSON.parse(window.localStorage.getItem(KEY) || "[]")); } catch { /* noop */ }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !hydrated) return;
    window.localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const add: Ctx["add"] = (i, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((x) => x.variant_id === i.variant_id);
      if (found) return prev.map((x) => x.variant_id === i.variant_id ? { ...x, quantity: x.quantity + qty } : x);
      return [...prev, { ...i, id: crypto.randomUUID(), quantity: qty }];
    });
    supabase.from("analytics_events").insert({ event_type: "add_to_cart", product_id: i.product_id }).then(() => {});
  };
  const remove = (id: string) => setItems((p) => p.filter((x) => x.id !== id));
  const setQty = (id: string, qty: number) => setItems((p) => p.map((x) => x.id === id ? { ...x, quantity: Math.max(1, qty) } : x));
  const clear = () => setItems([]);
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return <CartCtx.Provider value={{ items, add, remove, setQty, clear, subtotal, count, hydrated }}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside provider");
  return c;
}
