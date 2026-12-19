import { Star } from "lucide-react";

export function ReviewStars({
  rating,
  size = 14,
}: {
  rating: number;
  size?: number;
}) {
  const filledStars = Math.round(rating);

  return (
    <span
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
      className="inline-flex items-center gap-0.5"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          aria-hidden="true"
          className={
            index < filledStars
              ? "fill-[#D4AF37] text-[#D4AF37]"
              : "text-white/20"
          }
          key={index}
          size={size}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}
