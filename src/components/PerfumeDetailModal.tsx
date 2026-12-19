"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Clock3, Plus, Star, X } from "lucide-react";
import { FramelessPerfumeImage } from "@/components/FramelessPerfumeImage";
import { PerfumeBottle } from "@/components/PerfumeBottle";
import { ReviewStars } from "@/components/ReviewStars";
import { useCart } from "@/context/CartContext";
import { formatPKR, getSizePrices } from "@/lib/currency";
import { fetchApprovedReviews, submitReview } from "@/lib/reviews";
import type { Perfume } from "@/types/perfume";
import type { ProductReview } from "@/types/review";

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
  const reviewProductId = perfume.databaseId ?? perfume.id;
  const selectedSize =
    sizeOptions.find((option) => option.label === size) ?? sizeOptions[0];
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewError, setReviewError] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewConfirmation, setReviewConfirmation] = useState("");

  useEffect(() => {
    let active = true;

    fetchApprovedReviews(reviewProductId)
      .then((loadedReviews) => {
        if (active) setReviews(loadedReviews);
      })
      .catch((error: unknown) => {
        if (active) {
          setReviewError(
            error instanceof Error ? error.message : "Unable to load reviews.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadingReviews(false);
      });

    return () => {
      active = false;
    };
  }, [reviewProductId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const submitCustomerReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setReviewError("");
    setReviewConfirmation("");

    if (!customerName.trim() || !comment.trim()) {
      setReviewError("Enter your name and review before submitting.");
      return;
    }

    setSubmittingReview(true);

    try {
      await submitReview({
        product_id: reviewProductId,
        customer_name: customerName.trim(),
        rating,
        comment: comment.trim(),
      });
      setCustomerName("");
      setComment("");
      setRating(5);
      setReviewConfirmation(
        "Thank you! Your review will appear after approval.",
      );
    } catch (error: unknown) {
      setReviewError(
        error instanceof Error ? error.message : "Unable to submit review.",
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((total, review) => total + review.rating, 0) /
        reviews.length
      : 0;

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
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {reviews.length > 0 ? (
              <>
                <ReviewStars rating={averageRating} size={15} />
                <span className="text-xs text-ivory">
                  {averageRating.toFixed(1)}
                </span>
                <span className="text-xs text-muted">
                  ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
                </span>
              </>
            ) : (
              <span className="text-xs text-muted">No reviews yet</span>
            )}
          </div>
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

          <section className="mt-8 border-t border-white/[0.08] pt-6">
            <h3 className="font-display text-2xl text-ivory">Customer reviews</h3>
            {loadingReviews ? (
            <p className="mt-4 text-xs text-muted">Loading reviews...</p>
            ) : reviewError ? (
            <p className="mt-4 text-xs text-red-300" role="alert">
              {reviewError}
            </p>
            ) : reviews.length > 0 ? (
            <div className="mt-4 space-y-3">
              {reviews.map((review) => (
                <article
                  className="border border-white/[0.08] bg-[#0a0a0a] p-4"
                  key={review.id}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-ivory">
                      {review.customer_name}
                    </p>
                    <ReviewStars rating={review.rating} />
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-muted">
                    {review.comment}
                  </p>
                  <p className="mt-2 text-[10px] text-muted/70">
                    {new Date(review.created_at).toLocaleDateString()}
                  </p>
                </article>
              ))}
            </div>
            ) : (
            <p className="mt-2 text-xs text-muted">
              Be the first to share your impression.
            </p>
            )}

            <form
            className="mt-6 space-y-3"
            onSubmit={submitCustomerReview}
            >
            <h4 className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D4AF37]">
              Write a Review
            </h4>
            <label className="sr-only" htmlFor="review-customer-name">
              Your name
            </label>
            <input
              autoComplete="name"
              className="h-11 w-full border border-white/10 bg-[#0a0a0a] px-3 text-xs text-ivory outline-none placeholder:text-muted/70 focus:border-[#D4AF37]/60"
              id="review-customer-name"
              maxLength={100}
              name="customer_name"
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Your name"
              required
              value={customerName}
            />
            <div>
              <span className="mb-1 block text-[10px] uppercase tracking-[0.12em] text-muted">
                Your rating
              </span>
              <div aria-label="Your rating" className="flex gap-1" role="group">
                {Array.from({ length: 5 }, (_, index) => {
                  const starRating = index + 1;
                  return (
                    <button
                      aria-label={`${starRating} ${starRating === 1 ? "star" : "stars"}`}
                      aria-pressed={rating === starRating}
                      className="grid h-9 w-9 place-items-center text-[#D4AF37] transition hover:scale-110"
                      key={starRating}
                      onClick={() => setRating(starRating)}
                      type="button"
                    >
                      <Star
                        aria-hidden="true"
                        className={
                          starRating <= rating
                            ? "fill-[#D4AF37] text-[#D4AF37]"
                            : "text-white/25"
                        }
                        size={18}
                      />
                    </button>
                  );
                })}
              </div>
              <input name="rating" type="hidden" value={rating} />
            </div>
            <label className="sr-only" htmlFor="review-comment">
              Your review
            </label>
            <textarea
              className="min-h-[96px] w-full resize-y border border-white/10 bg-[#0a0a0a] px-3 py-3 text-xs text-ivory outline-none placeholder:text-muted/70 focus:border-[#D4AF37]/60"
              id="review-comment"
              maxLength={1000}
              name="comment"
              onChange={(event) => setComment(event.target.value)}
              placeholder="Share your experience with this fragrance"
              required
              value={comment}
            />
            {reviewConfirmation && (
              <p className="text-xs text-[#D4AF37]" role="status">
                {reviewConfirmation}
              </p>
            )}
            <button
              className="h-11 w-full bg-[#D4AF37] text-[10px] font-bold uppercase tracking-[0.14em] text-[#0A0A0A] transition hover:bg-[#E5C76B] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={submittingReview}
              type="submit"
            >
              {submittingReview ? "Submitting..." : "Submit review"}
            </button>
            </form>
          </section>
        </div>
      </section>
    </div>
  );
}
