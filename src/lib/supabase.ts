import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { perfumes as fallbackPerfumes } from "@/data/perfumes";
import type {
  FragranceFamily,
  Perfume,
  PerfumeCategory,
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

const categories: PerfumeCategory[] = ["Men", "Women", "Unisex", "Attar"];
const families: FragranceFamily[] = [
  "Oud",
  "Woody",
  "Oriental",
  "Fresh",
  "Floral",
];
export function formatSupabaseError(error: unknown): string {
  console.error("Supabase error:", error);

  if (!error || typeof error !== "object") {
    return "An unexpected database error occurred. Please try again.";
  }

  const details = error as {
    message?: unknown;
    code?: unknown;
    details?: unknown;
  };
  const code =
    typeof details.code === "string" || typeof details.code === "number"
      ? String(details.code)
      : null;
  const message =
    typeof details.message === "string" ? details.message.toLowerCase() : "";

  if (code === "23505" || message.includes("duplicate") || message.includes("unique")) {
    return "A record with this value already exists. Please use a unique value.";
  }
  if (code === "23503") {
    return "This record is still linked to other data and cannot be removed.";
  }
  if (code === "42501" || code === "401" || code === "403") {
    return "You do not have permission to complete this action.";
  }
  if (code?.startsWith("PGRST")) {
    return "The request could not be completed. Please try again.";
  }

  return "An unexpected database error occurred. Please try again.";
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
  const databaseId = String(record.id ?? "").trim();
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
  const storedPrices: Record<string, number> = {};
  if (Array.isArray(record.sizes)) {
    for (const entry of record.sizes) {
      if (!entry || typeof entry !== "object") continue;
      const sizeRecord = entry as Record<string, unknown>;
      const label = String(sizeRecord.label ?? sizeRecord.size ?? "").trim();
      const price = numberValue(sizeRecord.price ?? sizeRecord.price_pkr);
      if (label && price > 0) storedPrices[label] = price;
    }
  }

  const prices: Record<string, number> =
    Object.keys(storedPrices).length > 0 ? storedPrices : {};
  if (Object.keys(prices).length === 0) {
    if (pricesRecord) {
      for (const [label, rawPrice] of Object.entries(pricesRecord)) {
        const price = numberValue(rawPrice);
        if (label.trim() && price > 0) prices[label.trim()] = price;
      }
    }

    const legacyPrices: Record<string, unknown> = {
      "50ml": record.price_50ml,
      "100ml": record.price_100ml,
      "12ml Attar": record.price_attar,
    };
    for (const [label, rawPrice] of Object.entries(legacyPrices)) {
      const price = numberValue(rawPrice);
      if (price > 0 && prices[label] === undefined) prices[label] = price;
    }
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
    databaseId: databaseId || undefined,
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
    isHot: record.is_hot === true,
    showInCatalog: record.show_in_catalog !== false,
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
