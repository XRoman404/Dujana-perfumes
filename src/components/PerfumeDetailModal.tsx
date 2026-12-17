"use client";

import { useEffect, useState } from "react";
import { Clock3, Plus, X } from "lucide-react";
import { FramelessPerfumeImage } from "@/components/FramelessPerfumeImage";
import { PerfumeBottle } from "@/components/PerfumeBottle";
import { useCart } from "@/context/CartContext";
import { formatPKR, getSizePrices } from "@/lib/currency";
import type { Perfume } from "@/types/perfume";

export function PerfumeDetailModal({
  perfume,
  onClose,
}: {
  perfume: Perfume;
  onClose: () => void;
}) {
  const [size, setSize] = useState(
    () => getSizePrices(perfume.prices)[0]?.label ?? "",
  );
  const { addItem, openCart } = useCart();
  const sizeOptions = getSizePrices(perfume.prices);
  const selectedSize =
    sizeOptions.find((option) => option.label === size) ?? sizeOptions[0];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        aria-labelledby="perfume-title"
        aria-modal="true"
        className="relative my-auto grid w-full max-w-4xl overflow-hidden border border-border bg-[#111114] shadow-2xl md:grid-cols-[.8fr_1.2fr]"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <button
          aria-label="Close fragrance details"
          className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-obsidian/70 text-ivory hover:text-gold"
          onClick={onClose}
          type="button"
        >
          <X size={17} />
        </button>
        <div
          className="relative flex min-h-[260px] items-center justify-center overflow-hidden md:min-h-[520px]"
          style={{
            background: `radial-gradient(ellipse at 50% 58%, ${perfume.accent}40, transparent 53%), #0a0a0a`,
          }}
        >
          {perfume.imageUrl ? (
            <FramelessPerfumeImage
              alt={`${perfume.name} perfume`}
              className="p-8"
              sizes="(max-width: 768px) 100vw, 320px"
              src={perfume.imageUrl}
              variant="modal"
            />
          ) : (
            <PerfumeBottle
              accent={perfume.accent}
              className="h-[255px] w-[190px] md:h-[340px] md:w-[240px]"
              id={`detail-${perfume.id}`}
            />
          )}
        </div>
        <div className="p-6 sm:p-9">
          <p className="eyebrow">
            {perfume.family}
            {perfume.category !== "Unisex" && ` · ${perfume.category}`}
          </p>
          <h2 className="mt-2 font-display text-4xl text-ivory" id="perfume-title">
            {perfume.name}
          </h2>
          <p className="mt-1 text-sm text-muted">{perfume.subtitle}</p>
          <p className="mt-5 text-sm leading-6 text-muted">{perfume.description}</p>

          <div className="mt-6 grid grid-cols-3 gap-3" id="notes-guide">
            {[
              { label: "Top notes", notes: perfume.notes.top },
              { label: "Heart notes", notes: perfume.notes.middle },
              { label: "Base notes", notes: perfume.notes.base },
            ].map((layer) => (
              <div className="border-t border-gold/45 pt-3" key={layer.label}>
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-gold">
                  {layer.label}
                </p>
                <p className="mt-2 text-[11px] leading-5 text-ivory/75">
                  {layer.notes.join(" · ")}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-6 border-y border-border py-4">
            <div className="flex items-center gap-2 text-xs text-muted">
              <Clock3 className="text-gold" size={15} />
              <span>{perfume.lastingHours}</span>
            </div>
            <div className="text-xs text-muted">
              Projection <span className="ml-1 text-ivory">{perfume.projection}</span>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {sizeOptions.map((option) => (
              <button
                aria-pressed={selectedSize?.label === option.label}
                className={`border px-3 py-2 text-[11px] transition ${
                  selectedSize?.label === option.label
                    ? "border-gold bg-gold/10 text-gold"
                    : "border-border text-muted hover:border-gold/50"
                }`}
                key={option.label}
                onClick={() => setSize(option.label)}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between gap-4">
            <p aria-live="polite" className="font-display text-2xl text-ivory">
              {selectedSize ? formatPKR(selectedSize.price) : "Price on request"}
            </p>
            <button
              className="inline-flex h-12 items-center justify-center gap-2 bg-gold px-5 text-[10px] font-bold uppercase tracking-[0.13em] text-obsidian transition hover:bg-[#E5C76B] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={perfume.in_stock === false || !selectedSize}
              onClick={() => {
                if (!selectedSize) return;
                addItem(perfume.id, selectedSize.label, selectedSize.price);
                onClose();
                openCart();
              }}
              type="button"
            >
              <Plus size={15} />{" "}
              {perfume.in_stock === false
                ? "Out of Stock"
                : selectedSize
                  ? "Add to bag"
                  : "Unavailable"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
