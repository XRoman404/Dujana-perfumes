export type SizeOption = string;

export type PerfumeCategory = "Men" | "Women" | "Unisex" | "Attar";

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
  databaseId?: string;
  name: string;
  subtitle: string;
  description: string;
  category: PerfumeCategory;
  family: FragranceFamily;
  notes: FragranceNote;
  lastingHours: string;
  projection: "Intimate" | "Moderate" | "Strong" | "Powerful";
  prices: Record<string, number>;
  accent: string;
  imageUrl?: string;
  isHot?: boolean;
  showInCatalog?: boolean;
  featured?: boolean;
  in_stock?: boolean;
}

export interface CartItem {
  perfumeId: string;
  size: SizeOption;
  unitPrice: number;
  quantity: number;
}

export interface OrderForm {
  name: string;
  phone: string;
  city: string;
  address: string;
  notes: string;
}
