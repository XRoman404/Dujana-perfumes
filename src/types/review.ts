export type ReviewId = string | number;

export interface ProductReview {
  id: ReviewId;
  product_id: string;
  customer_name: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

export interface NewProductReview {
  product_id: string;
  customer_name: string;
  rating: number;
  comment: string;
}
