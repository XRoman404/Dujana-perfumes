"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPKR } from "@/lib/currency";
import {
  formatSupabaseError,
  isSupabaseConfigured,
  supabase,
} from "@/lib/supabase";
import type { OrderForm } from "@/types/perfume";

const FREE_DELIVERY_THRESHOLD = 4000;
const DELIVERY_FEE = 250;

interface Confirmation {
  reference: string;
  whatsappUrl: string;
  total: number;
  itemCount: number;
  city: string;
}

export function CartDrawer() {
  const {
    items,
    subtotal,
    isCartOpen,
    closeCart,
    removeItem,
    updateQuantity,
    clearCart,
    catalog,
  } = useCart();
  const [form, setForm] = useState<OrderForm>({
    name: "",
    phone: "",
    city: "Karachi",
    address: "",
    notes: "",
  });
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  useEffect(() => {
    if (!isCartOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartOpen, closeCart]);

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  const updateForm = (field: keyof OrderForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");
  };

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const customerName = form.name.trim();
    const city = form.city.trim();
    const address = form.address.trim();
    const notes = form.notes.trim();
    const normalizedPhone = form.phone.replace(/\D/g, "");

    if (!customerName) {
      setFormError("Enter the customer's full name.");
      return;
    }
    if (!/^03\d{9}$/.test(normalizedPhone)) {
      setFormError("Enter a valid Pakistani mobile number, e.g. 0300-1234567.");
      return;
    }
    if (!city) {
      setFormError("Enter a city for delivery.");
      return;
    }
    if (!address) {
      setFormError("Enter the full delivery address.");
      return;
    }
    if (items.length === 0) {
      setFormError("Add at least one fragrance before placing your order.");
      return;
    }

    const orderLines = items.map((item) => {
      const perfume = catalog.find((entry) => entry.id === item.perfumeId);
      if (!perfume) return "";
      return `• ${perfume.name} (${item.size}) x ${item.quantity} = ${formatPKR(
        item.unitPrice * item.quantity,
      )}`;
    }).filter(Boolean);
    if (orderLines.length !== items.length) {
      setFormError("Some cart items could not be matched to the catalog. Refresh and try again.");
      return;
    }

    const randomPart =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()
        : Math.random().toString(36).slice(2, 8).toUpperCase();
    const reference = `ADP-${new Date().getFullYear()}-${randomPart}`;
    const message = [
      `Assalamu alaikum, I'd like to place order ${reference}.`,
      "",
      ...orderLines,
      "",
      `Subtotal: ${formatPKR(subtotal)}`,
      `Delivery: ${deliveryFee === 0 ? "Free" : formatPKR(deliveryFee)}`,
      `Total: ${formatPKR(total)}`,
      "",
      `Name: ${customerName}`,
      `Phone: ${normalizedPhone}`,
      `City: ${city}`,
      `Address: ${address}`,
      ...(notes ? [`Order notes: ${notes}`] : []),
      "",
      "Payment: Cash on Delivery",
    ].join("\n");
    const whatsappNumber = (
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923000000000"
    ).replace(/\D/g, "");
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      message,
    )}`;

    const orderItems = items.map((item) => {
      const perfume = catalog.find((entry) => entry.id === item.perfumeId);
      return {
        perfume_id: item.perfumeId,
        name: perfume?.name ?? item.perfumeId,
        size: item.size,
        quantity: item.quantity,
        unit_price_pkr: item.unitPrice,
        line_total_pkr: item.unitPrice * item.quantity,
      };
    });

    if (!isSupabaseConfigured || !supabase) {
      setFormError("Online checkout is unavailable because Supabase is not configured.");
      return;
    }

    setIsSubmitting(true);
    setFormError("");
    const { error } = await supabase
      .from("orders")
      .insert(
        {
          order_ref: reference,
          customer_name: customerName,
          phone: normalizedPhone,
          city,
          address,
          notes,
          items: orderItems,
          subtotal_pkr: subtotal,
          delivery_pkr: deliveryFee,
          total_pkr: total,
        },
        { defaultToNull: false },
      );
    setIsSubmitting(false);

    if (error) {
      console.error(
        `Unable to save order. ${formatSupabaseError(error)}`,
      );
      setFormError("We couldn't save your order. Please try again; your bag has not been cleared.");
      return;
    }

    clearCart();
    setConfirmation({ reference, whatsappUrl, total, itemCount, city });
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  if (!isCartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px]"
      onClick={closeCart}
    >
      <aside
        aria-label="Shopping bag and checkout"
        aria-modal="true"
        className="drawer-panel absolute right-0 top-0 flex h-full w-full max-w-[500px] flex-col border-l border-border bg-[#111114] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-border px-5 sm:px-7">
          <div className="flex items-center gap-3">
            <ShoppingBag className="text-gold" size={18} />
            <h2 className="font-display text-2xl">Your bag</h2>
            <span className="text-xs text-muted">({itemCount})</span>
          </div>
          <button
            aria-label="Close shopping bag"
            className="grid h-10 w-10 place-items-center text-muted transition hover:text-ivory"
            onClick={closeCart}
            type="button"
          >
            <X size={19} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          {confirmation ? (
            <div className="flex min-h-full flex-col items-center justify-center text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                <Check size={27} />
              </span>
              <p className="eyebrow mt-6">Order received</p>
              <h3 className="mt-2 font-display text-4xl">Shukriya</h3>
              <p className="mt-3 max-w-xs text-sm leading-6 text-muted">
                Your order summary is ready for WhatsApp. We’ll confirm delivery
                to {confirmation.city} shortly.
              </p>
              <div className="mt-7 w-full border border-border bg-surface p-5 text-left">
                <div className="flex justify-between gap-3 text-xs">
                  <span className="text-muted">Reference</span>
                  <span className="font-medium text-gold">{confirmation.reference}</span>
                </div>
                <div className="mt-3 flex justify-between gap-3 text-xs">
                  <span className="text-muted">Items</span>
                  <span>{confirmation.itemCount}</span>
                </div>
                <div className="mt-3 flex justify-between gap-3 border-t border-border pt-3 text-sm">
                  <span className="text-muted">Order total</span>
                  <span>{formatPKR(confirmation.total)}</span>
                </div>
              </div>
              <a
                className="mt-5 text-xs text-gold underline underline-offset-4"
                href={confirmation.whatsappUrl}
                rel="noreferrer"
                target="_blank"
              >
                Continue to WhatsApp
              </a>
              <button
                className="mt-6 text-xs text-muted transition hover:text-ivory"
                onClick={() => {
                  setConfirmation(null);
                  closeCart();
                }}
                type="button"
              >
                Continue browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-border text-muted">
                <ShoppingBag size={23} />
              </span>
              <h3 className="mt-5 font-display text-3xl">Your bag is waiting</h3>
              <p className="mt-2 text-sm text-muted">
                Find a fragrance that feels like you.
              </p>
              <a
                className="mt-6 bg-gold px-6 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-obsidian"
                href="#collection"
                onClick={closeCart}
              >
                Explore the collection
              </a>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {items.map((item) => {
                  const perfume = catalog.find(
                    (entry) => entry.id === item.perfumeId,
                  );
                  if (!perfume) return null;
                  return (
                    <article
                      className="flex gap-4 border-b border-border pb-4"
                      key={`${item.perfumeId}-${item.size}-${item.unitPrice}`}
                    >
                      <div
                        className="grid h-[92px] w-[76px] shrink-0 place-items-center"
                        style={{
                          background: `radial-gradient(ellipse, ${perfume.accent}40, transparent 70%), #1a1918`,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="h-[56px] w-[34px] rounded-b-md rounded-t-[40%] border border-gold/55"
                          style={{
                            background: `linear-gradient(90deg, ${perfume.accent}80, #1a1510)`,
                          }}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-xl">{perfume.name}</h3>
                            <p className="mt-0.5 text-[11px] text-muted">
                              {item.size} · {perfume.family}
                            </p>
                          </div>
                          <button
                            aria-label={`Remove ${perfume.name} from bag`}
                            className="grid h-8 w-8 shrink-0 place-items-center text-muted hover:text-red-300"
                            onClick={() =>
                              removeItem(item.perfumeId, item.size, item.unitPrice)
                            }
                            type="button"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex h-8 items-center border border-border">
                            <button
                              aria-label={`Decrease ${perfume.name} quantity`}
                              className="grid h-7 w-8 place-items-center text-muted hover:text-gold"
                              onClick={() =>
                                updateQuantity(
                                  item.perfumeId,
                                  item.size,
                                  item.unitPrice,
                                  item.quantity - 1,
                                )
                              }
                              type="button"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-6 text-center text-xs">{item.quantity}</span>
                            <button
                              aria-label={`Increase ${perfume.name} quantity`}
                              className="grid h-7 w-8 place-items-center text-muted hover:text-gold"
                              onClick={() =>
                                updateQuantity(
                                  item.perfumeId,
                                  item.size,
                                  item.unitPrice,
                                  item.quantity + 1,
                                )
                              }
                              type="button"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <span className="text-xs">{formatPKR(item.unitPrice * item.quantity)}</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="mt-5 space-y-3 border-b border-border pb-5 text-xs">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>{formatPKR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Delivery</span>
                  <span>{deliveryFee === 0 ? "Free" : formatPKR(deliveryFee)}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-sm text-ivory">
                  <span>Total</span>
                  <span>{formatPKR(total)}</span>
                </div>
                <p className="pt-1 text-[10px] leading-5 text-muted">
                  {subtotal >= FREE_DELIVERY_THRESHOLD
                    ? "Your order qualifies for free delivery."
                    : `Free delivery on orders above ${formatPKR(
                        FREE_DELIVERY_THRESHOLD,
                      )}.`}
                </p>
              </div>

              <form className="mt-6 space-y-3" onSubmit={submitOrder}>
                <div className="mb-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-gold">
                    Cash on Delivery
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    Share your delivery details to place your order on WhatsApp.
                  </p>
                </div>
                <label className="sr-only" htmlFor="order-name">Customer name</label>
                <input
                  autoComplete="name"
                  className="h-11 w-full border border-border bg-surface px-3 text-xs outline-none placeholder:text-muted/70 focus:border-gold/60"
                  id="order-name"
                  onChange={(event) => updateForm("name", event.target.value)}
                  placeholder="Full name"
                  required
                  value={form.name}
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="sr-only" htmlFor="order-phone">Phone number</label>
                    <input
                      autoComplete="tel"
                      className="h-11 w-full border border-border bg-surface px-3 text-xs outline-none placeholder:text-muted/70 focus:border-gold/60"
                      id="order-phone"
                      inputMode="tel"
                      maxLength={14}
                      onChange={(event) => updateForm("phone", event.target.value)}
                      placeholder="03XX-XXXXXXX"
                      required
                      value={form.phone}
                    />
                  </div>
                  <div>
                    <label className="sr-only" htmlFor="order-city">City</label>
                    <input
                      autoComplete="address-level2"
                      className="h-11 w-full border border-border bg-surface px-3 text-xs outline-none placeholder:text-muted/70 focus:border-gold/60"
                      id="order-city"
                      onChange={(event) => updateForm("city", event.target.value)}
                      placeholder="City"
                      required
                      value={form.city}
                    />
                  </div>
                </div>
                <label className="sr-only" htmlFor="order-address">Full delivery address</label>
                <textarea
                  autoComplete="street-address"
                  className="min-h-[74px] w-full resize-y border border-border bg-surface px-3 py-3 text-xs outline-none placeholder:text-muted/70 focus:border-gold/60"
                  id="order-address"
                  onChange={(event) => updateForm("address", event.target.value)}
                  placeholder="Full delivery address"
                  required
                  value={form.address}
                />
                <label className="sr-only" htmlFor="order-notes">Optional order notes</label>
                <textarea
                  className="min-h-[60px] w-full resize-y border border-border bg-surface px-3 py-3 text-xs outline-none placeholder:text-muted/70 focus:border-gold/60"
                  id="order-notes"
                  onChange={(event) => updateForm("notes", event.target.value)}
                  placeholder="Order notes (optional)"
                  value={form.notes}
                />
                {formError && (
                  <p className="text-xs text-red-300" role="alert">{formError}</p>
                )}
                <button
                  className="h-12 w-full bg-gold text-[10px] font-bold uppercase tracking-[0.15em] text-obsidian transition hover:bg-[#E5C76B] disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isSubmitting}
                  type="submit"
                >
                  {isSubmitting
                    ? "Saving order..."
                    : `Place COD order · ${formatPKR(total)}`}
                </button>
                <p className="text-center text-[10px] text-muted">
                  No online payment required. Pay when your order arrives.
                </p>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
