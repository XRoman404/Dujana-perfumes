import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { perfumes as fallbackPerfumes } from "@/data/perfumes";
import type {
  FragranceFamily,
  Perfume,
  PerfumeCategory,
  SizeOption,
} from "@/types/perfume";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

function isValidSupabaseUrl(value: string | undefined): value is string {
  if (!value) return false;

  try {
    const url = new URL(value);
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      Boolean(url.hostname)
    );
  } catch {
    return false;
  }
}

function isValidSupabaseKey(value: string | undefined): value is string {
  if (!value) return false;

  const normalized = value.toLowerCase();
  if (
    normalized.includes("your-") ||
    normalized.includes("example") ||
    normalized.includes("replace")
  ) {
    return false;
  }

  return (
    value.startsWith("sb_publishable_") ||
    value.startsWith("eyJ") ||
    value.length >= 20
  );
}

export const isSupabaseConfigured =
  isValidSupabaseUrl(supabaseUrl) && isValidSupabaseKey(supabaseAnonKey);

export const supabase: SupabaseClient | null =
  isSupabaseConfigured && supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

const PRODUCT_IMAGE_BUCKET = "product-images";
const MAX_PRODUCT_IMAGE_SIZE = 5 * 1024 * 1024;
const PRODUCT_IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function uploadProductImage(file: File): Promise<string> {
  const extension = PRODUCT_IMAGE_EXTENSIONS[file.type];
  if (!extension) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }
  if (file.size === 0) {
    throw new Error("The selected image is empty.");
  }
  if (file.size > MAX_PRODUCT_IMAGE_SIZE) {
    throw new Error("Image must be 5 MB or smaller.");
  }
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const filePath = `${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Image upload failed: ${formatSupabaseError(error)}`);
  }

  const { data } = supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .getPublicUrl(filePath);
  return data.publicUrl;
}

const categories: PerfumeCategory[] = ["Men", "Women", "Unisex"];
const families: FragranceFamily[] = [
  "Oud",
  "Woody",
  "Oriental",
  "Fresh",
  "Floral",
];
const sizes: SizeOption[] = ["50ml", "100ml", "12ml Attar"];

export function formatSupabaseError(error: unknown): string {
  if (!error || typeof error !== "object") {
    return "Unknown Supabase error";
  }

  const details = error as {
    message?: unknown;
    code?: unknown;
    details?: unknown;
  };
  const message =
    typeof details.message === "string" ? details.message : "Unknown error";
  const code =
    typeof details.code === "string" || typeof details.code === "number"
      ? String(details.code)
      : null;
  const detail =
    typeof details.details === "string" ? details.details : null;

  return [message, code ? `code=${code}` : null, detail ? `details=${detail}` : null]
    .filter(Boolean)
    .join(" | ");
}

function textArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function numberValue(...values: unknown[]): number {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim()) {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return 0;
}

function mapRecord(record: Record<string, unknown>): Perfume | null {
  const id = String(record.slug ?? record.id ?? record.perfume_id ?? "").trim();
  const name = String(record.name ?? record.title ?? "").trim();
  if (!id || !name) return null;

  const categoryValue = String(record.category ?? "Unisex");
  const category = categories.includes(categoryValue as PerfumeCategory)
    ? (categoryValue as PerfumeCategory)
    : "Unisex";
  const familyValue = String(record.family ?? record.fragrance_family ?? "Fresh");
  const family = families.includes(familyValue as FragranceFamily)
    ? (familyValue as FragranceFamily)
    : "Fresh";

  const pricesRecord =
    record.prices && typeof record.prices === "object"
      ? (record.prices as Record<string, unknown>)
      : null;
  const priceKeys: Record<SizeOption, string[]> = {
    "50ml": ["50ml", "price_50ml", "price50ml"],
    "100ml": ["100ml", "price_100ml", "price100ml"],
    "12ml Attar": ["12ml Attar", "price_attar", "price12mlAttar", "attar"],
  };
  const prices = {} as Record<SizeOption, number>;
  for (const size of sizes) {
    const directValues = priceKeys[size].map((key) => record[key]);
    const jsonValues = pricesRecord
      ? priceKeys[size].map((key) => pricesRecord[key])
      : [];
    prices[size] = numberValue(...directValues, ...jsonValues);
  }

  const notes =
    record.notes && typeof record.notes === "object"
      ? (record.notes as Record<string, unknown>)
      : null;
  const topNotes = textArray(
    record.top_notes ?? record.topNotes ?? notes?.top,
  );
  const middleNotes = textArray(
    record.middle_notes ?? record.heart_notes ?? record.middleNotes ?? notes?.middle,
  );
  const baseNotes = textArray(
    record.base_notes ?? record.baseNotes ?? notes?.base,
  );

  const projectionValue = String(record.projection ?? "Moderate");
  const projection =
    ["Intimate", "Moderate", "Strong", "Powerful"].includes(projectionValue)
      ? (projectionValue as Perfume["projection"])
      : "Moderate";

  return {
    id,
    name,
    subtitle: String(record.subtitle ?? ""),
    description: String(record.description ?? ""),
    category,
    family,
    notes: {
      top: topNotes,
      middle: middleNotes,
      base: baseNotes,
    },
    lastingHours: String(record.lasting_hours ?? record.lastingHours ?? ""),
    projection,
    prices,
    accent: String(record.accent ?? record.accent_color ?? "#9d6c3e"),
    imageUrl: String(record.image_url ?? record.imageUrl ?? "").trim() || undefined,
    featured: record.featured === true,
    in_stock:
      record.in_stock === undefined
        ? true
        : record.in_stock === true ||
          record.in_stock === "true" ||
          record.in_stock === 1 ||
          record.in_stock === "1",
  };
}

export async function fetchCatalogProducts(): Promise<Perfume[]> {
  if (!supabase) return fallbackPerfumes;

  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      console.warn(
        `Unable to load fragrances from Supabase. Falling back to local catalog. ${formatSupabaseError(error)}`,
      );
      return fallbackPerfumes;
    }
    if (!data || data.length === 0) {
      console.warn(
        "Supabase products table is empty. Falling back to local catalog.",
      );
      return fallbackPerfumes;
    }

    const mapped = data
      .map((record) =>
        mapRecord(record as unknown as Record<string, unknown>),
      )
      .filter((product): product is Perfume => product !== null);

    return mapped.length > 0 ? mapped : fallbackPerfumes;
  } catch (error) {
    console.warn(
      `Unable to load fragrances from Supabase. Falling back to local catalog. ${formatSupabaseError(error)}`,
    );
    return fallbackPerfumes;
  }
}
