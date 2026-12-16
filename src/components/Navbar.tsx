"use client";

import { useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { CartDrawer } from "@/components/CartDrawer";

const links = [
  { label: "Collection", href: "#collection" },
  { label: "Notes Guide", href: "#notes-guide" },
  { label: "Why Us", href: "#why-us" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const { itemCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-obsidian/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <a aria-label="Abu Dujana Perfume home" className="group flex items-center gap-3" href="#">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-gold/60 font-display text-xl text-gold transition group-hover:bg-gold group-hover:text-obsidian">
              A
            </span>
            <span className="leading-tight">
              <span className="block font-display text-lg tracking-[0.12em] text-ivory sm:text-xl">
                ABU DUJANA
              </span>
              <span className="block text-[9px] tracking-[0.36em] text-gold">
                P E R F U M E
              </span>
            </span>
          </a>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            {links.map((link) => (
              <a
                className="text-xs tracking-wide text-muted transition hover:text-gold"
                href={link.href}
                key={link.label}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              aria-label={`Open shopping bag, ${itemCount} items`}
              className="relative grid h-11 w-11 place-items-center rounded-full border border-border text-ivory transition hover:border-gold hover:text-gold"
              onClick={openCart}
              type="button"
            >
              <ShoppingBag size={18} strokeWidth={1.6} />
              {itemCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-obsidian">
                  {itemCount}
                </span>
              )}
            </button>
            <button
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              className="grid h-11 w-11 place-items-center text-ivory md:hidden"
              onClick={() => setMobileOpen((open) => !open)}
              type="button"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav aria-label="Mobile navigation" className="border-t border-border bg-surface px-5 py-3 md:hidden">
            {links.map((link) => (
              <a
                className="block border-b border-border/70 py-3 text-sm text-muted last:border-0"
                href={link.href}
                key={link.label}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>
      <CartDrawer />
    </>
  );
}
