"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { PerfumeBottle } from "@/components/PerfumeBottle";
import { perfumes as fallbackPerfumes } from "@/data/perfumes";
import { fetchCatalogProducts } from "@/lib/supabase";
import type { Perfume } from "@/types/perfume";

const MAX_SLIDES = 5;

function selectSlides(products: Perfume[]) {
  const featured = products.filter((perfume) => perfume.featured);
  return (featured.length > 0 ? featured : products).slice(0, MAX_SLIDES);
}

export function Hero() {
  const [slides, setSlides] = useState(() => selectSlides(fallbackPerfumes));
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchCatalogProducts().then((products) => {
      if (!active) return;
      setSlides(selectSlides(products));
      setActiveIndex(0);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 4000);
    return () => window.clearInterval(intervalId);
  }, [paused, slides.length]);

  const showPrevious = () => {
    setActiveIndex((current) => (current - 1 + slides.length) % slides.length);
  };
  const showNext = () => {
    setActiveIndex((current) => (current + 1) % slides.length);
  };
  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.changedTouches.item(0)?.clientX ?? null;
  };
  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    const endX = event.changedTouches.item(0)?.clientX;
    touchStartX.current = null;
    if (startX === null || endX === undefined) return;

    const distance = endX - startX;
    if (Math.abs(distance) < 50) return;
    if (distance < 0) showNext();
    else showPrevious();
  };

  return (
    <section className="relative isolate overflow-hidden border-b border-white/[0.06]">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_42%,rgba(139,94,46,0.18),transparent_38%),radial-gradient(ellipse_at_13%_91%,rgba(212,175,55,0.07),transparent_30%)]" />
      <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-8 px-5 py-14 sm:px-8 md:min-h-[690px] md:grid-cols-[1.05fr_.95fr] md:py-20">
        <div className="relative z-10 max-w-2xl">
          <p className="eyebrow mb-6">Karachi-crafted · Made to linger</p>
          <h1 className="font-display text-[3.55rem] font-medium leading-[0.94] tracking-[-0.035em] text-ivory sm:text-7xl lg:text-[5.5rem]">
            Fragrance,
            <br />
            with a lasting
            <br />
            <span className="italic text-gold">presence.</span>
          </h1>
          <p className="mt-7 max-w-lg text-sm leading-7 text-muted sm:text-base">
            Discover a world of rich oud, luminous florals, and refined attars.
            Thoughtfully composed in Karachi, for the moments that become
            memories.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              className="group inline-flex min-h-12 items-center gap-3 bg-gold px-6 text-xs font-bold tracking-[0.12em] text-obsidian transition hover:bg-[#E5C76B]"
              href="#collection"
            >
              EXPLORE COLLECTION
              <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              className="inline-flex min-h-12 items-center gap-2 border border-white/15 px-5 text-xs tracking-[0.1em] text-ivory transition hover:border-gold/70 hover:text-gold"
              href="#collection"
            >
              BEST SELLERS
            </a>
          </div>
          <div className="mt-12 flex items-center gap-4 text-[10px] uppercase tracking-[0.2em] text-muted">
            <span className="h-px w-10 bg-gold/60" />
            High oil concentration · Long-wearing
          </div>
        </div>

        <div
          aria-label="Featured perfumes"
          aria-roledescription="carousel"
          className="relative mx-auto flex h-[390px] w-full max-w-[500px] items-center justify-center sm:h-[480px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          role="region"
        >
          <div className="absolute h-[300px] w-[300px] rounded-full border border-gold/10 sm:h-[390px] sm:w-[390px]" />
          <div className="absolute h-[250px] w-[250px] rounded-full border border-gold/10 sm:h-[330px] sm:w-[330px]" />
          <div className="absolute h-56 w-56 rounded-full bg-[#a06e34]/10 blur-[70px] sm:h-72 sm:w-72" />
          <span className="absolute left-2 top-14 z-10 font-display text-sm italic text-gold/50 sm:left-4 sm:top-20">
            Extrait de parfum
          </span>
          <div
            className="relative z-10 h-full w-full overflow-hidden touch-pan-y"
            onTouchCancel={() => {
              touchStartX.current = null;
            }}
            onTouchEnd={handleTouchEnd}
            onTouchStart={handleTouchStart}
          >
            <div
              className="flex h-full w-full transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
              {slides.map((slide, index) => (
                <div
                  aria-hidden={index !== activeIndex}
                  aria-label={`${index + 1} of ${slides.length}: ${slide.name}`}
                  aria-roledescription="slide"
                  className="relative flex h-full w-full shrink-0 items-center justify-center"
                  inert={index !== activeIndex}
                  key={slide.id}
                  role="group"
                >
                  {slide.imageUrl ? (
                    <div className="relative z-10 h-[230px] w-[165px] -translate-y-8 sm:h-[365px] sm:w-[260px] sm:translate-y-0">
                      <Image
                        alt={`${slide.name} perfume bottle`}
                        className="object-contain drop-shadow-2xl"
                        fill
                        loading={index === activeIndex ? "eager" : "lazy"}
                        sizes="(max-width: 768px) 165px, 260px"
                        src={slide.imageUrl}
                        unoptimized
                      />
                    </div>
                  ) : (
                    <div className="relative z-10 h-[230px] w-[165px] -translate-y-8 sm:h-[365px] sm:w-[260px] sm:translate-y-0">
                      <PerfumeBottle
                        accent={slide.accent}
                        className="h-full w-full"
                        id={`hero-product-${slide.id}`}
                      />
                    </div>
                  )}
                  <div className="absolute bottom-16 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap text-center sm:bottom-8 sm:left-auto sm:right-0 sm:translate-x-0 sm:border-l sm:border-gold/50 sm:pl-4 sm:text-left">
                    <p className="font-display text-2xl text-ivory">
                      {slide.name}
                    </p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted">
                      {slide.id === "oud-al-sultan"
                        ? "THE SIGNATURE COLLECTION"
                        : slide.subtitle || `${slide.family} collection`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button
            aria-label="Previous featured perfume"
            className="absolute left-0 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center border border-gold/50 bg-obsidian/80 text-gold backdrop-blur transition hover:bg-gold hover:text-obsidian sm:left-2 sm:h-12 sm:w-12"
            onClick={showPrevious}
            type="button"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            aria-label="Next featured perfume"
            className="absolute right-0 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center border border-gold/50 bg-obsidian/80 text-gold backdrop-blur transition hover:bg-gold hover:text-obsidian sm:right-2 sm:h-12 sm:w-12"
            onClick={showNext}
            type="button"
          >
            <ChevronRight size={20} />
          </button>
          <a
            aria-label="Scroll to collection"
            className="absolute bottom-5 left-1/2 z-20 grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full border border-white/15 bg-obsidian/50 text-gold transition hover:border-gold"
            href="#collection"
          >
            <ArrowDown size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
