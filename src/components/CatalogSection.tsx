"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search, Sparkles } from "lucide-react";
import { PerfumeBottle } from "@/components/PerfumeBottle";
import { PerfumeDetailModal } from "@/components/PerfumeDetailModal";
import { fetchCatalogProducts } from "@/lib/supabase";
import { useCart } from "@/context/CartContext";
import { formatPKR, getSizePrices } from "@/lib/currency";
import type {
  FragranceFamily,
  Perfume,
  PerfumeCategory,
  SizeOption,
} from "@/types/perfume";

const categories = ["All", "Men", "Women", "Unisex", "Attar"] as const;
const families = ["All", "Oud", "Woody", "Oriental", "Fresh", "Floral"] as const;
export function CatalogSection() {
  const [perfumes, setPerfumes] = useState<Perfume[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [family, setFamily] = useState<(typeof families)[number]>("All");
  const [search, setSearch] = useState("");
  const [selectedSizes, setSelectedSizes] = useState<Record<string, SizeOption>>({});
  const [selectedPerfume, setSelectedPerfume] = useState<Perfume | null>(null);
  const { addItem, openCart } = useCart();

  useEffect(() => {
    let active = true;
    fetchCatalogProducts().then((products) => {
      if (!active) return;
      setPerfumes(products);
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const visiblePerfumes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return perfumes.filter((perfume) => perfume.showInCatalog !== false).filter((perfume) => {
      const matchesCategory =
        category === "All" ||
        (category === "Attar"
          ? perfume.category === "Attar" ||
            Object.keys(perfume.prices).some((label) =>
              label.toLowerCase().includes("attar"),
            )
          : perfume.category === (category as PerfumeCategory));
      const matchesFamily =
        family === "All" || perfume.family === (family as FragranceFamily);
      const searchable = [
        perfume.name,
        perfume.subtitle,
        perfume.description,
        perfume.family,
        ...perfume.notes.top,
        ...perfume.notes.middle,
        ...perfume.notes.base,
      ]
        .join(" ")
        .toLowerCase();
      return matchesCategory && matchesFamily && searchable.includes(query);
    });
  }, [category, family, search, perfumes]);

  const chooseSize = (perfumeId: string, size: SizeOption) => {
    setSelectedSizes((current) => ({ ...current, [perfumeId]: size }));
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28" id="collection">
      <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div>
          <p className="eyebrow mb-4">Find your signature</p>
          <h2 className="font-display text-5xl font-medium leading-none text-ivory sm:text-6xl">
            The collection
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-6 text-muted">
            Distinctive compositions, each with a story on the skin. Find the
            notes that feel like you.
          </p>
        </div>
        <label className="flex h-12 w-full items-center gap-3 border border-border bg-surface px-4 transition focus-within:border-gold/60 md:max-w-[310px]">
          <Search aria-hidden="true" className="shrink-0 text-muted" size={17} />
          <input
            aria-label="Search fragrances by name or note"
            className="w-full bg-transparent text-sm text-ivory outline-none placeholder:text-muted/70"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search a scent or note..."
            type="search"
            value={search}
          />
        </label>
      </div>

      <div className="mt-9 space-y-4 border-y border-border py-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <span className="w-24 shrink-0 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
            Shop by
          </span>
          <div aria-label="Filter by category" className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                aria-pressed={category === item}
                className={`rounded-full border px-4 py-2 text-[11px] transition ${
                  category === item
                    ? "border-gold bg-gold text-obsidian"
                    : "border-border text-muted hover:border-gold/60 hover:text-ivory"
                }`}
                key={item}
                onClick={() => setCategory(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <span className="w-24 shrink-0 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
            Fragrance
          </span>
          <div aria-label="Filter by fragrance family" className="flex flex-wrap gap-2">
            {families.map((item) => (
              <button
                aria-pressed={family === item}
                className={`rounded-full border px-4 py-2 text-[11px] transition ${
                  family === item
                    ? "border-gold bg-gold text-obsidian"
                    : "border-border text-muted hover:border-gold/60 hover:text-ivory"
                }`}
                key={item}
                onClick={() => setFamily(item)}
                type="button"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-5 mt-7 flex items-center justify-between">
        <p aria-live="polite" className="text-xs text-muted">
          {visiblePerfumes.length} {visiblePerfumes.length === 1 ? "fragrance" : "fragrances"}
        </p>
        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gold/80">
          <Sparkles size={13} /> Crafted in Karachi
        </span>
      </div>

      {isLoading ? (
        <div className="border border-border bg-surface px-6 py-16 text-center">
          <p className="font-display text-3xl text-ivory">Loading the collection</p>
        </div>
      ) : visiblePerfumes.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visiblePerfumes.map((perfume, index) => {
            const sizeOptions = getSizePrices(perfume.prices);
            const selectedSize =
              sizeOptions.find(
                (option) => option.label === selectedSizes[perfume.id],
              ) ?? sizeOptions[0];
            return (
              <article
                className="product-card group overflow-hidden border border-border bg-surface transition duration-300 hover:-translate-y-1 hover:border-gold/40"
                key={perfume.id}
              >
                <div
                  className="product-image-stage relative flex h-[280px] items-center justify-center overflow-hidden"
                  style={{
                    background: `radial-gradient(ellipse at 50% 63%, ${perfume.accent}30, transparent 48%), linear-gradient(145deg, #151411, #0a0a0a 62%, #11100e)`,
                  }}
                >
                  {perfume.featured && (
                    <span className="absolute left-4 top-4 z-10 border border-gold/35 bg-obsidian/55 px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] text-gold">
                      Best seller
                    </span>
                  )}
                  {perfume.in_stock === false && (
                    <span className="absolute bottom-4 left-4 z-10 border border-red-300/40 bg-obsidian/80 px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] text-red-200">
                      Out of Stock
                    </span>
                  )}
                  <span className="absolute right-4 top-4 z-10 text-[9px] uppercase tracking-[0.15em] text-white/40">
                    No. 0{index + 1}
                  </span>
                  {perfume.imageUrl ? (
                    <Image
                      alt={`${perfume.name} perfume`}
                      className="product-card-image z-0 object-contain p-6"
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      src={perfume.imageUrl}
                      unoptimized
                    />
                  ) : (
                    <PerfumeBottle
                      accent={perfume.accent}
                      className="h-[225px] w-[160px]"
                      id={`card-${perfume.id}`}
                    />
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.16em] text-gold/80">
                        {perfume.family} · {perfume.category}
                      </p>
                      <h3 className="mt-1 font-display text-2xl text-ivory">
                        {perfume.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted">{perfume.subtitle}</p>
                    </div>
                    <button
                      aria-label={`View notes for ${perfume.name}`}
                      className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-border text-muted transition hover:border-gold hover:text-gold"
                      onClick={() => setSelectedPerfume(perfume)}
                      type="button"
                    >
                      <ArrowUpRight size={15} />
                    </button>
                  </div>
                  <div className="mt-5">
                    <p className="mb-2 text-[10px] uppercase tracking-[0.12em] text-muted">
                      Choose a size
                    </p>
                    <div
                      aria-label={`Sizes for ${perfume.name}`}
                      className="flex flex-wrap gap-2"
                      role="group"
                    >
                      {sizeOptions.map((option) => (
                        <button
                          aria-pressed={selectedSize?.label === option.label}
                          className={`min-h-9 rounded-full border px-3 text-[11px] transition ${
                            selectedSize?.label === option.label
                              ? "border-gold bg-gold/10 text-gold"
                              : "border-border text-muted hover:border-gold/50 hover:text-ivory"
                          }`}
                          key={option.label}
                          onClick={() => chooseSize(perfume.id, option.label)}
                          type="button"
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                    <p aria-live="polite" className="mt-3 text-sm font-medium text-ivory">
                      {selectedSize
                        ? formatPKR(selectedSize.price)
                        : "Price on request"}
                    </p>
                  </div>
                  <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
                    <button
                      className="h-10 bg-gold text-[10px] font-bold uppercase tracking-[0.12em] text-obsidian transition hover:bg-[#E5C76B] disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={perfume.in_stock === false || !selectedSize}
                      onClick={() => {
                        if (!selectedSize) return;
                        addItem(perfume.id, selectedSize.label, selectedSize.price);
                        openCart();
                      }}
                      type="button"
                    >
                      {perfume.in_stock === false
                        ? "Out of Stock"
                        : selectedSize
                          ? "Add to bag"
                          : "Unavailable"}
                    </button>
                    <button
                      className="h-10 border border-border px-3 text-[10px] uppercase tracking-[0.08em] text-muted transition hover:border-gold/60 hover:text-gold"
                      onClick={() => setSelectedPerfume(perfume)}
                      type="button"
                    >
                      Notes
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="border border-border bg-surface px-6 py-16 text-center">
          <p className="font-display text-3xl text-ivory">No scents found</p>
          <p className="mt-2 text-sm text-muted">
            Try a different name, note, or filter.
          </p>
          <button
            className="mt-5 text-xs text-gold underline underline-offset-4"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setFamily("All");
            }}
            type="button"
          >
            Clear filters
          </button>
        </div>
      )}

      {selectedPerfume && (
        <PerfumeDetailModal
          key={selectedPerfume.id}
          onClose={() => setSelectedPerfume(null)}
          perfume={selectedPerfume}
        />
      )}
    </section>
  );
}
