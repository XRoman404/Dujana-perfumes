export type SizeOption = "50ml" | "100ml" | "12ml Attar";

export type PerfumeCategory = "Men" | "Women" | "Unisex";

export type FragranceFamily =
  | "Oud"
  | "Woody"
  | "Oriental"
  | "Fresh"
  | "Floral";

export interface FragranceNote {
  top: string[];
  middle: string[];
  base: string[];
}

export interface Perfume {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  category: PerfumeCategory;
  family: FragranceFamily;
  notes: FragranceNote;
  lastingHours: string;
  projection: "Intimate" | "Moderate" | "Strong" | "Powerful";
  prices: Record<SizeOption, number>;
  accent: string;
  imageUrl?: string;
  featured?: boolean;
  in_stock?: boolean;
}

export interface CartItem {
  perfumeId: string;
  size: SizeOption;
  quantity: number;
}

export interface OrderForm {
  name: string;
  phone: string;
  city: string;
  address: string;
  notes: string;
}
