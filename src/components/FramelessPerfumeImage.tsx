import Image from "next/image";

interface FramelessPerfumeImageProps {
  alt: string;
  src: string;
  sizes: string;
  className?: string;
  loading?: "eager" | "lazy";
  variant?: "hero" | "card" | "modal";
}

const imageMask =
  "radial-gradient(ellipse 62% 68% at 50% 52%, #000 38%, rgba(0, 0, 0, 0.72) 58%, rgba(0, 0, 0, 0.22) 74%, transparent 88%)";
const edgeFeather =
  "radial-gradient(ellipse 72% 76% at 50% 50%, transparent 45%, rgba(10, 10, 10, 0.65) 75%, #0a0a0a 96%)";
const backdropGlow =
  "radial-gradient(circle, rgba(212, 175, 55, 0.14) 0%, rgba(120, 88, 24, 0.06) 38%, transparent 72%)";

export function FramelessPerfumeImage({
  alt,
  src,
  sizes,
  className = "",
  loading,
  variant = "card",
}: FramelessPerfumeImageProps) {
  return (
    <div className="absolute inset-0 z-0 isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: backdropGlow,
          transform:
            variant === "hero"
              ? "scale(1.25)"
              : variant === "modal"
                ? "scale(1.1)"
                : undefined,
        }}
      />
      <Image
        alt={alt}
        className={`frameless-perfume-image mix-blend-lighten object-contain ${className}`}
        fill
        loading={loading}
        sizes={sizes}
        src={src}
        style={{
          maskImage: imageMask,
          WebkitMaskImage: imageMask,
          filter: "contrast(1.06) saturate(1.04)",
        }}
        unoptimized
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{ background: edgeFeather }}
      />
    </div>
  );
}
