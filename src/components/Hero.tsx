"use client";

import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { FramelessPerfumeImage } from "@/components/FramelessPerfumeImage";
import { PerfumeBottle } from "@/components/PerfumeBottle";
import { perfumes as fallbackPerfumes } from "@/data/perfumes";
import { fetchCatalogProducts } from "@/lib/supabase";
import type { Perfume } from "@/types/perfume";

function selectSlides(products: Perfume[]) {
  const hotProducts = products.filter((perfume) => perfume.isHot === true);
  return hotProducts.length > 0 ? hotProducts : products.slice(0, 3);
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
    }, 5000);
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
    <section className="relative isolate overflow-x-hidden overflow-y-hidden border-b border-white/[0.06]">
      <div className="hero-atmosphere absolute inset-0 -z-10" />
      <div className="mx-auto flex min-h-[650px] w-full max-w-7xl flex-col items-center gap-8 px-5 pt-24 pb-14 text-center sm:px-8 sm:pt-28 sm:pb-16 lg:grid lg:min-h-[690px] lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:py-20 lg:text-left">
        <div className="relative z-10 w-full min-w-0 max-w-2xl lg:w-auto lg:min-w-[auto]">
          <p className="eyebrow mb-6">Karachi-crafted · Made to linger</p>
          <h1 className="max-w-full font-display text-[clamp(2.5rem,11vw,3.55rem)] font-medium leading-[0.94] tracking-[-0.035em] text-ivory sm:text-7xl lg:text-[5.5rem]">
            Fragrance,
            <br />
            with a lasting
            <br />
            <span className="italic text-gold">presence.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-lg text-sm leading-7 text-muted sm:text-base lg:mx-0">
            Discover a world of rich oud, luminous florals, and refined attars.
            Thoughtfully composed in Karachi, for the moments that become
            memories.
          </p>
          <div className="mt-8 flex w-full max-w-full flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:w-auto lg:flex-wrap lg:justify-start">
            <a
              className="group inline-flex min-h-12 w-full max-w-full items-center justify-center gap-3 bg-gold px-4 text-xs font-bold tracking-[0.12em] text-obsidian transition hover:bg-[#E5C76B] sm:w-auto sm:px-6"
              href="#collection"
            >
              EXPLORE COLLECTION
              <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              className="inline-flex min-h-12 w-full max-w-full items-center justify-center gap-2 border border-white/15 px-5 text-xs tracking-[0.1em] text-ivory transition hover:border-gold/70 hover:text-gold sm:w-auto"
              href="#collection"
            >
              BEST SELLERS
            </a>
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4 text-[10px] uppercase tracking-[0.2em] text-muted lg:flex-nowrap lg:justify-start">
            <span className="h-px w-10 bg-gold/60" />
            High oil concentration · Long-wearing
          </div>
        </div>

        <div
          aria-label="Featured perfumes"
          aria-roledescription="carousel"
          className="relative mx-auto flex h-[390px] w-full max-w-[320px] flex-col items-center justify-center text-center sm:h-[480px] sm:max-w-[360px] lg:max-w-[500px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          role="region"
        >
          <div className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10 sm:h-[390px] sm:w-[390px]" />
          <div className="absolute left-1/2 top-1/2 h-[250px] w-[250px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10 sm:h-[330px] sm:w-[330px]" />
          <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#a06e34]/15 blur-[85px] sm:h-72 sm:w-72" />
          <span className="absolute right-2 top-14 z-10 font-display text-sm italic text-gold/50 sm:right-4 sm:top-20">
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
                    <div className="relative z-10 mx-auto h-[230px] w-[165px] lg:h-[365px] lg:w-[260px]">
                      <FramelessPerfumeImage
                        alt={`${slide.name} perfume bottle`}
                        className="hero-bottle-image"
                        loading={index === activeIndex ? "eager" : "lazy"}
                        sizes="(max-width: 1023px) 165px, 260px"
                        src={slide.imageUrl}
                        variant="hero"
                      />
                    </div>
                  ) : (
                    <div className="relative z-10 mx-auto h-[230px] w-[165px] lg:h-[365px] lg:w-[260px]">
                      <PerfumeBottle
                        accent={slide.accent}
                        className="hero-bottle-illustration h-full w-full"
                        id={`hero-product-${slide.id}`}
                      />
                    </div>
                  )}
                  <div className="absolute bottom-16 left-1/2 z-10 w-full -translate-x-1/2 px-2 text-center lg:bottom-8 lg:left-auto lg:right-0 lg:w-auto lg:translate-x-0 lg:border-l lg:border-gold/50 lg:pl-4 lg:text-left lg:whitespace-nowrap">
                    <p className="font-display text-2xl leading-tight text-ivory lg:leading-normal">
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
        </div>
      </div>
    </section>
  );
}
