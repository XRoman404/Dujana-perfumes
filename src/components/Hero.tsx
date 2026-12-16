import { ArrowDown, ArrowUpRight } from "lucide-react";
import { perfumes } from "@/data/perfumes";
import { PerfumeBottle } from "@/components/PerfumeBottle";

export function Hero() {
  const signature = perfumes[0];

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

        <div className="relative mx-auto flex h-[390px] w-full max-w-[500px] items-center justify-center sm:h-[480px]">
          <div className="absolute h-[300px] w-[300px] rounded-full border border-gold/10 sm:h-[390px] sm:w-[390px]" />
          <div className="absolute h-[250px] w-[250px] rounded-full border border-gold/10 sm:h-[330px] sm:w-[330px]" />
          <div className="absolute h-56 w-56 rounded-full bg-[#a06e34]/10 blur-[70px] sm:h-72 sm:w-72" />
          <div className="relative z-10 h-[300px] w-[215px] sm:h-[365px] sm:w-[260px]">
            <PerfumeBottle accent={signature.accent} className="h-full w-full" id="hero-oud" />
          </div>
          <div className="absolute bottom-8 right-0 hidden border-l border-gold/50 pl-4 sm:block">
            <p className="font-display text-2xl text-ivory">{signature.name}</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted">
              The signature collection
            </p>
          </div>
          <span className="absolute left-2 top-14 font-display text-sm italic text-gold/50 sm:left-4 sm:top-20">
            Extrait de parfum
          </span>
          <a
            aria-label="Scroll to collection"
            className="absolute bottom-5 left-1/2 grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full border border-white/15 text-gold transition hover:border-gold"
            href="#collection"
          >
            <ArrowDown size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
