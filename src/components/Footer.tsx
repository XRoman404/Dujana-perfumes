import { ArrowUpRight, Instagram, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-obsidian" id="contact">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_.8fr_1fr] md:py-16">
        <div>
          <a aria-label="Abu Dujana Perfume home" className="inline-flex items-center gap-3" href="#">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-gold/60 font-display text-xl text-gold">
              A
            </span>
            <span className="leading-tight">
              <span className="block font-display text-lg tracking-[0.12em] text-ivory">
                ABU DUJANA
              </span>
              <span className="block text-[9px] tracking-[0.36em] text-gold">
                P E R F U M E
              </span>
            </span>
          </a>
          <p className="mt-5 max-w-sm text-xs leading-6 text-muted">
            Distinctive fragrances, thoughtfully composed in Karachi. Find the
            notes that feel like you.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
            Explore
          </h2>
          <div className="mt-4 flex flex-col gap-3 text-xs text-muted">
            <a className="transition hover:text-ivory" href="#collection">The collection</a>
            <a className="transition hover:text-ivory" href="#notes-guide">Fragrance notes</a>
            <a className="transition hover:text-ivory" href="#why-us">Our promise</a>
          </div>
        </div>
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
            Say salaam
          </h2>
          <div className="mt-4 flex flex-col gap-3 text-xs text-muted">
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 shrink-0 text-gold" size={14} />
              Karachi, Pakistan
            </p>
            <a className="flex items-center gap-2 transition hover:text-ivory" href="tel:+923000000000">
              <Phone className="text-gold" size={14} />
              +92 300 0000000
            </a>
            <a
              className="inline-flex items-center gap-2 transition hover:text-ivory"
              href="https://www.instagram.com/"
              rel="noreferrer"
              target="_blank"
            >
              <Instagram className="text-gold" size={14} />
              Follow our journey <ArrowUpRight size={12} />
            </a>
          </div>
        </div>
      </div>
      <div className="gold-rule mx-auto max-w-7xl" />
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-5 py-5 text-[10px] text-muted sm:px-8 md:flex-row">
        <p>© {new Date().getFullYear()} ABU DUJANA PERFUME. All rights reserved.</p>
        <p>Crafted with intention in Karachi, Pakistan.</p>
      </div>
    </footer>
  );
}
