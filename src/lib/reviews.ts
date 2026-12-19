import { formatSupabaseError, supabase } from "@/lib/supabase";
import type {
  NewProductReview,
  ProductReview,
  ReviewId,
} from "@/types/review";

function getSupabaseClient() {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }
  return supabase;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mapReview(value: unknown): ProductReview {
  if (!isRecord(value)) {
    throw new Error("Supabase returned an invalid review.");
  }

  const { id, product_id, customer_name, rating, comment, is_approved, created_at } =
    value;
  const normalizedRating = Number(rating);
  if (
    (typeof id !== "string" && typeof id !== "number") ||
    (typeof product_id !== "string" && typeof product_id !== "number") ||
    typeof customer_name !== "string" ||
    !Number.isInteger(normalizedRating) ||
    normalizedRating < 1 ||
    normalizedRating > 5 ||
    typeof comment !== "string" ||
    typeof is_approved !== "boolean" ||
    typeof created_at !== "string"
  ) {
    throw new Error("Supabase returned a review with invalid fields.");
  }

  return {
    id,
    product_id: String(product_id),
    customer_name,
    rating: normalizedRating,
    comment,
    is_approved,
    created_at,
  };
}

export async function fetchApprovedReviews(
  productId?: string,
  limit?: number,
): Promise<ProductReview[]> {
  let query = getSupabaseClient()
    .from("reviews")
    .select("*")
    .eq("is_approved", true)
    .order("created_at", { ascending: false });

  if (productId) query = query.eq("product_id", productId);
  if (limit !== undefined) query = query.limit(limit);

  const { data, error } = await query;
  if (error) {
    throw new Error(`Unable to load reviews: ${formatSupabaseError(error)}`);
  }
  return (data ?? []).map(mapReview);
}

export async function fetchAllReviews(): Promise<ProductReview[]> {
  const { data, error } = await getSupabaseClient()
    .from("reviews")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load reviews: ${formatSupabaseError(error)}`);
  }
  return (data ?? []).map(mapReview);
}

export async function submitReview(review: NewProductReview): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("reviews")
    .insert({ ...review, is_approved: false });

  if (error) {
    throw new Error(`Unable to submit review: ${formatSupabaseError(error)}`);
  }
}

export async function setReviewApproval(
  id: ReviewId,
  isApproved: boolean,
): Promise<void> {
  const { data, error } = await getSupabaseClient()
    .from("reviews")
    .update({ is_approved: isApproved })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to update review: ${formatSupabaseError(error)}`);
  }
  if (!data) {
    throw new Error("Review not found or permission denied.");
  }
}

export async function removeReview(id: ReviewId): Promise<void> {
  const { data, error } = await getSupabaseClient()
    .from("reviews")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to delete review: ${formatSupabaseError(error)}`);
  }
  if (!data) {
    throw new Error("Review not found or permission denied.");
  }
}
