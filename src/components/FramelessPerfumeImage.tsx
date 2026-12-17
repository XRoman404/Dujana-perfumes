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
  "radial-gradient(ellipse 68% 72% at 50% 50%, #000 45%, transparent 100%)";

export function FramelessPerfumeImage({
  alt,
  src,
  sizes,
  className = "",
  loading,
  variant = "card",
}: FramelessPerfumeImageProps) {
  return (
    <Image
      alt={alt}
      className={`frameless-perfume-image mix-blend-lighten object-contain ${className}`}
      data-variant={variant}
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
  );
}
