"use client";

import { useEffect, useState } from "react";
import { ReviewStars } from "@/components/ReviewStars";
import { fetchCatalogProducts } from "@/lib/supabase";
import { fetchApprovedReviews } from "@/lib/reviews";
import type { ProductReview } from "@/types/review";

interface ClientImpression extends ProductReview {
  productName: string;
}

export function ClientImpressionsSection() {
  const [impressions, setImpressions] = useState<ClientImpression[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([fetchApprovedReviews(undefined, 4), fetchCatalogProducts()])
      .then(([reviews, products]) => {
        if (!active) return;
        const productNames = new Map<string, string>();
        for (const product of products) {
          productNames.set(product.id, product.name);
          if (product.databaseId) {
            productNames.set(product.databaseId, product.name);
          }
        }
        setImpressions(
          reviews.map((review) => ({
            ...review,
            productName:
              productNames.get(review.product_id) ?? "ABU Dujana fragrance",
          })),
        );
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load client impressions.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="border-y border-border bg-[#0a0a0a]" id="client-impressions">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="mb-8 text-center">
          <p className="eyebrow mb-3">Stories from our customers</p>
          <h2 className="font-display text-4xl text-ivory sm:text-5xl">
            Client Impressions
          </h2>
        </div>

        {loading ? (
          <p className="text-center text-xs text-muted">
            Gathering client impressions...
          </p>
        ) : error ? (
          <p className="text-center text-xs text-red-300" role="alert">
            {error}
          </p>
        ) : impressions.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {impressions.map((impression) => (
              <article
                className="border border-amber-200/10 bg-white/[0.02] p-5"
                key={impression.id}
              >
                <ReviewStars rating={impression.rating} />
                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-ivory/85">
                  “{impression.comment}”
                </p>
                <div className="mt-5 border-t border-white/[0.08] pt-3">
                  <p className="text-xs font-medium text-ivory">
                    {impression.customer_name}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[#D4AF37]/80">
                    {impression.productName}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="text-center text-xs text-muted">
            Customer stories will appear here soon.
          </p>
        )}
      </div>
    </section>
  );
}
