import {
  BadgeCheck,
  Clock3,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

const pillars = [
  {
    icon: <BadgeCheck size={21} strokeWidth={1.5} />,
    title: "High oil concentration",
    description: "Carefully balanced compositions with a rich, lasting presence.",
  },
  {
    icon: <Clock3 size={21} strokeWidth={1.5} />,
    title: "Made to stay",
    description: "Thoughtful blends designed to last 10–14 hours on your skin.",
  },
  {
    icon: <PackageCheck size={21} strokeWidth={1.5} />,
    title: "Delivered with care",
    description: "Cash on delivery, bringing your chosen scent across Pakistan.",
  },
  {
    icon: <RefreshCw size={21} strokeWidth={1.5} />,
    title: "A considered exchange",
    description: "Reach out within 7 days if your order needs attention.",
  },
];

export function BrandStorySection() {
  return (
    <section className="border-y border-border bg-[#101012]" id="why-us">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow mb-4">The Abu Dujana promise</p>
          <h2 className="font-display text-4xl text-ivory sm:text-5xl">
            Made with care. Worn with meaning.
          </h2>
          <p className="mt-4 text-sm leading-6 text-muted">
            Fragrance should feel personal. From the first note to the final
            delivery, every detail is chosen with you in mind.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar) => (
            <article className="border-t border-border pt-5" key={pillar.title}>
              <span className="grid h-10 w-10 place-items-center rounded-full border border-gold/35 text-gold">
                {pillar.icon}
              </span>
              <h3 className="mt-4 font-display text-2xl text-ivory">{pillar.title}</h3>
              <p className="mt-2 text-xs leading-5 text-muted">{pillar.description}</p>
            </article>
          ))}
        </div>
        <div className="mt-14 flex items-center justify-center gap-2 text-xs text-muted">
          <ShieldCheck className="text-gold" size={16} />
          <span>Secure order details · Payment on delivery</span>
        </div>
      </div>
    </section>
  );
}
