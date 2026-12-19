"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  ChevronDown,
  Edit3,
  ExternalLink,
  ImagePlus,
  LoaderCircle,
  LogOut,
  PackagePlus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { FramelessPerfumeImage } from "@/components/FramelessPerfumeImage";
import { ReviewStars } from "@/components/ReviewStars";
import { formatPKR, getSizePrices } from "@/lib/currency";
import {
  fetchAllReviews,
  removeReview,
  setReviewApproval,
} from "@/lib/reviews";
import {
  formatSupabaseError,
  supabase,
  uploadProductImage,
} from "@/lib/supabase";
import type { ProductReview } from "@/types/review";

type OrderStatus = "Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled";

interface OrderRecord {
  id?: string | number;
  order_ref?: string;
  customer_name?: string;
  phone?: string;
  city?: string;
  address?: string;
  items?: unknown;
  total_pkr?: number | string;
  subtotal_pkr?: number | string;
  status?: string;
  created_at?: string;
  [key: string]: unknown;
}

interface SizeEntry {
  label: string;
  price: number;
}

interface SizeFormEntry {
  label: string;
  price: string;
}

interface ProductRecord {
  id?: string | number;
  name?: string;
  slug?: string;
  category?: string;
  fragrance_family?: string;
  family?: string;
  description?: string;
  top_notes?: unknown;
  middle_notes?: unknown;
  base_notes?: unknown;
  image_url?: string | null;
  is_hot?: boolean;
  show_in_catalog?: boolean;
  sizes?: unknown;
  price_50ml?: number | string;
  price_100ml?: number | string;
  price_attar?: number | string;
  in_stock?: boolean;
  [key: string]: unknown;
}

interface ProductForm {
  name: string;
  slug: string;
  category: "Men" | "Women" | "Unisex" | "Attar";
  fragranceFamily: "Oud" | "Woody" | "Fresh" | "Floral" | "Oriental";
  description: string;
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
  imageUrl: string;
  isHot: boolean;
  showInCatalog: boolean;
  sizes: SizeFormEntry[];
  inStock: boolean;
}

const emptyProductForm: ProductForm = {
  name: "",
  slug: "",
  category: "Men",
  fragranceFamily: "Oud",
  description: "",
  topNotes: "",
  heartNotes: "",
  baseNotes: "",
  imageUrl: "",
  isHot: false,
  showInCatalog: true,
  sizes: [{ label: "", price: "" }],
  inStock: true,
};

const orderStatuses: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function textArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }
  if (typeof value === "string") {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

function numberValue(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function shortSlugSuffix() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 6);
}

function cleanPakistanPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("92")) return digits;
  if (digits.startsWith("0")) return `92${digits.slice(1)}`;
  if (digits.length === 10) return `92${digits}`;
  return digits;
}

function parseSizes(value: unknown): SizeEntry[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const record = entry as Record<string, unknown>;
    const label = String(record.label ?? record.size ?? "").trim();
    const price = numberValue(record.price ?? record.price_pkr);
    return label ? [{ label, price }] : [];
  });
}

function getProductSizeEntries(product: ProductRecord): SizeEntry[] {
  const savedSizes = parseSizes(product.sizes);
  const prices: Record<string, number> = {};
  if (savedSizes.length > 0) {
    for (const size of savedSizes) {
      prices[size.label] = size.price;
    }
  } else {
    for (const [label, rawPrice] of [
      ["50ml", product.price_50ml],
      ["100ml", product.price_100ml],
      ["12ml Attar", product.price_attar],
    ] as const) {
      const price = numberValue(rawPrice);
      if (price > 0) prices[label] = price;
    }
  }
  return getSizePrices(prices);
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [authReady, setAuthReady] = useState(() => !supabase);
  const [activeTab, setActiveTab] = useState<
    "orders" | "products" | "reviews"
  >("orders");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [error, setError] = useState(() =>
    supabase ? "" : "Supabase is not configured.",
  );
  const [toast, setToast] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState<"All" | OrderStatus>("All");
  const [productModal, setProductModal] = useState<"add" | "edit" | null>(null);
  const [editingProduct, setEditingProduct] = useState<ProductRecord | null>(null);
  const [deleteProduct, setDeleteProduct] = useState<ProductRecord | null>(null);
  const [productForm, setProductForm] = useState<ProductForm>(emptyProductForm);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);
  const [reviewActionId, setReviewActionId] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const imagePreviewObjectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (imagePreviewObjectUrlRef.current) {
        URL.revokeObjectURL(imagePreviewObjectUrlRef.current);
      }
    };
  }, []);

  const fetchOrders = useCallback(async () => {
    if (!supabase) return;
    setLoadingOrders(true);
    setError("");
    const { data, error: requestError } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    setLoadingOrders(false);
    if (requestError) {
      setError(`Unable to load orders: ${formatSupabaseError(requestError)}`);
      return;
    }
    setOrders((data ?? []) as unknown as OrderRecord[]);
  }, []);

  const fetchProducts = useCallback(async () => {
    if (!supabase) return;
    setLoadingProducts(true);
    setError("");
    const { data, error: requestError } = await supabase
      .from("products")
      .select("*")
      .order("name", { ascending: true });
    setLoadingProducts(false);
    if (requestError) {
      setError(`Unable to load products: ${formatSupabaseError(requestError)}`);
      return;
    }
    setProducts((data ?? []) as unknown as ProductRecord[]);
  }, []);

  const fetchReviews = useCallback(async () => {
    if (!supabase) {
      setLoadingReviews(false);
      return;
    }

    setLoadingReviews(true);
    setError("");
    try {
      setReviews(await fetchAllReviews());
    } catch (loadError: unknown) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : `Unable to load reviews: ${formatSupabaseError(loadError)}`,
      );
    } finally {
      setLoadingReviews(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    supabase.auth.getUser().then(({ data, error: authError }) => {
      if (!active) return;
      if (authError || !data.user) {
        router.replace("/admin/login");
        return;
      }
      setAuthReady(true);
      void fetchOrders();
      void fetchProducts();
    });
    return () => {
      active = false;
    };
  }, [fetchOrders, fetchProducts, router]);

  const approveReview = async (review: ProductReview) => {
    const rowId = String(review.id);
    setReviewActionId(rowId);
    setError("");
    setToast("");

    try {
      await setReviewApproval(review.id, true);
      setReviews((current) =>
        current.map((entry) =>
          entry.id === review.id ? { ...entry, is_approved: true } : entry,
        ),
      );
      setToast("Review approved.");
    } catch (updateError: unknown) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : `Unable to approve review: ${formatSupabaseError(updateError)}`,
      );
    } finally {
      setReviewActionId(null);
    }
  };

  const deleteReview = async (review: ProductReview) => {
    if (
      !window.confirm(
        `Delete the review from ${review.customer_name}? This cannot be undone.`,
      )
    ) {
      return;
    }

    const rowId = String(review.id);
    setReviewActionId(rowId);
    setError("");
    setToast("");

    try {
      await removeReview(review.id);
      setReviews((current) => current.filter((entry) => entry.id !== review.id));
      setToast("Review deleted.");
    } catch (deleteError: unknown) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : `Unable to delete review: ${formatSupabaseError(deleteError)}`,
      );
    } finally {
      setReviewActionId(null);
    }
  };

  const logout = async () => {
    if (supabase) await supabase.auth.signOut();
    router.replace("/admin/login");
  };

  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((order) => String(order.status ?? "Pending").toLowerCase() === "pending").length;
    const delivered = orders.filter((order) => String(order.status ?? "").toLowerCase() === "delivered").length;
    const revenue = orders
      .filter((order) => String(order.status ?? "").toLowerCase() !== "cancelled")
      .reduce((sum, order) => sum + numberValue(order.total_pkr), 0);
    return { total, pending, delivered, revenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const query = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      const status = String(order.status ?? "Pending");
      const statusMatch = orderStatus === "All" || status.toLowerCase() === orderStatus.toLowerCase();
      const searchMatch =
        !query ||
        [order.order_ref, order.customer_name, order.phone]
          .map((value) => String(value ?? "").toLowerCase())
          .some((value) => value.includes(query));
      return statusMatch && searchMatch;
    });
  }, [orders, orderSearch, orderStatus]);

  const updateOrderStatus = async (order: OrderRecord, status: OrderStatus) => {
    if (!supabase) return;
    const id = String(order.id ?? order.order_ref ?? "");
    setUpdatingId(id);
    setToast("");
    const { error: updateError } = await supabase
      .from("orders")
      .update({ status })
      .or(order.id !== undefined ? `id.eq.${order.id}` : `order_ref.eq.${order.order_ref}`);
    setUpdatingId(null);
    if (updateError) {
      setToast(`Status update failed: ${formatSupabaseError(updateError)}`);
      return;
    }
    setOrders((current) =>
      current.map((entry) =>
        entry === order ? { ...entry, status } : entry,
      ),
    );
    setToast(`Order ${order.order_ref ?? ""} marked ${status}.`);
  };

  const deleteOrder = async (order: OrderRecord) => {
    if (!supabase) return;
    if (order.id === undefined || order.id === null) {
      setError("Order deletion failed: this order has no database ID.");
      setToast("");
      return;
    }

    const orderId = order.id;
    const rowId = String(orderId);
    const displayId = String(order.order_ref ?? orderId);
    const customerName = order.customer_name?.trim() || "Unknown customer";
    if (
      !window.confirm(
        `Delete order ${displayId} for ${customerName}? This cannot be undone.`,
      )
    ) {
      return;
    }

    setError("");
    setToast("");
    setDeletingOrderId(rowId);
    const originalIndex = orders.findIndex((entry) => entry.id === orderId);
    setOrders((current) => current.filter((entry) => entry.id !== orderId));

    try {
      const { error: deleteError } = await supabase
        .from("orders")
        .delete()
        .eq("id", orderId);

      if (deleteError) {
        setOrders((current) => {
          if (current.some((entry) => entry.id === orderId)) return current;
          const restored = [...current];
          restored.splice(Math.min(originalIndex, restored.length), 0, order);
          return restored;
        });
        setError(`Order deletion failed: ${formatSupabaseError(deleteError)}`);
        return;
      }

      setToast(`Order ${displayId} for ${customerName} was deleted.`);
    } catch (deleteError) {
      setOrders((current) => {
        if (current.some((entry) => entry.id === orderId)) return current;
        const restored = [...current];
        restored.splice(Math.min(originalIndex, restored.length), 0, order);
        return restored;
      });
      setError(
        `Order deletion failed: ${
          deleteError instanceof Error
            ? deleteError.message
            : formatSupabaseError(deleteError)
        }`,
      );
    } finally {
      setDeletingOrderId(null);
    }
  };

  const clearSelectedImage = () => {
    if (imagePreviewObjectUrlRef.current) {
      URL.revokeObjectURL(imagePreviewObjectUrlRef.current);
      imagePreviewObjectUrlRef.current = null;
    }
    setImagePreviewUrl("");
    setSelectedImage(null);
  };

  const openAddProduct = () => {
    setEditingProduct(null);
    clearSelectedImage();
    setProductForm(emptyProductForm);
    setProductModal("add");
  };

  const closeProductModal = () => {
    setProductModal(null);
    clearSelectedImage();
  };

  const openEditProduct = (product: ProductRecord) => {
    const sizes = getProductSizeEntries(product);
    setEditingProduct(product);
    clearSelectedImage();
    setProductForm({
      name: String(product.name ?? ""),
      slug: String(product.slug ?? ""),
      category: (["Men", "Women", "Unisex", "Attar"].includes(String(product.category))
        ? String(product.category)
        : "Unisex") as ProductForm["category"],
      fragranceFamily: (["Oud", "Woody", "Fresh", "Floral", "Oriental"].includes(
        String(product.fragrance_family ?? product.family),
      )
        ? String(product.fragrance_family ?? product.family)
        : "Fresh") as ProductForm["fragranceFamily"],
      description: String(product.description ?? ""),
      topNotes: textArray(product.top_notes).join(", "),
      heartNotes: textArray(product.middle_notes).join(", "),
      baseNotes: textArray(product.base_notes).join(", "),
      imageUrl: String(product.image_url ?? ""),
      isHot: product.is_hot === true,
      showInCatalog: product.show_in_catalog !== false,
      sizes: sizes.map((size) => ({
        label: size.label,
        price: String(size.price),
      })),
      inStock: product.in_stock !== false,
    });
    setProductModal("edit");
  };

  const handleImageSelection = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0] ?? null;
    event.currentTarget.value = "";
    if (!file) return;

    if (imagePreviewObjectUrlRef.current) {
      URL.revokeObjectURL(imagePreviewObjectUrlRef.current);
    }
    const previewUrl = URL.createObjectURL(file);
    imagePreviewObjectUrlRef.current = previewUrl;
    setImagePreviewUrl(previewUrl);
    setToast("");
    setSelectedImage(file);
  };

  const uploadSelectedImage = async () => {
    if (!selectedImage) return;

    setUploadingImage(true);
    setToast("");
    try {
      const imageUrl = await uploadProductImage(selectedImage);
      setProductForm((current) => ({ ...current, imageUrl }));
      clearSelectedImage();
      setToast("Photo uploaded. Save the product to apply it.");
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : formatSupabaseError(uploadError);
      setToast(`Photo upload failed: ${message}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    const supabaseClient = supabase;

    const name = productForm.name.trim();
    const baseSlug = slugify(productForm.slug || name);
    const sizes = productForm.sizes.map((size) => ({
      label: size.label.trim(),
      price: Number(size.price),
    }));
    const sizeLabels = sizes.map((size) => size.label.toLowerCase());

    if (
      !name ||
      !baseSlug ||
      sizes.length === 0 ||
      sizes.some(
        (size) => !size.label || !Number.isFinite(size.price) || size.price <= 0,
      ) ||
      new Set(sizeLabels).size !== sizeLabels.length
    ) {
      setToast(
        "Name, slug, and at least one size with a unique label and valid price are required.",
      );
      return;
    }

    setSavingProduct(true);
    setToast("");
    try {
      const { data: existingProducts, error: slugLookupError } = await supabaseClient
        .from("products")
        .select("id,slug");

      if (slugLookupError) {
        setToast(`Product save failed: ${formatSupabaseError(slugLookupError)}`);
        return;
      }

      const editingId =
        editingProduct?.id !== undefined ? String(editingProduct.id) : null;
      const existingSlugs = new Set(
        (existingProducts ?? [])
          .filter(
            (product) =>
              editingId === null ||
              String((product as Record<string, unknown>).id ?? "") !== editingId,
          )
          .map((product) =>
            String((product as Record<string, unknown>).slug ?? "").trim(),
          )
          .filter(Boolean),
      );

      let slug = baseSlug;
      if (existingSlugs.has(slug)) {
        let suffix = 2;
        while (existingSlugs.has(`${baseSlug}-${suffix}`)) {
          suffix += 1;
        }
        slug = `${baseSlug}-${suffix}`;
      }

      let imageUrl = productForm.imageUrl.trim();
      if (selectedImage) {
        imageUrl = await uploadProductImage(selectedImage);
        setProductForm((current) => ({ ...current, imageUrl }));
        clearSelectedImage();
      }
      const payload = {
        name,
        slug,
        category: productForm.category,
        fragrance_family: productForm.fragranceFamily,
        description: productForm.description.trim(),
        top_notes: textArray(productForm.topNotes),
        middle_notes: textArray(productForm.heartNotes),
        base_notes: textArray(productForm.baseNotes),
        image_url: imageUrl || null,
        is_hot: productForm.isHot,
        show_in_catalog: productForm.showInCatalog,
        sizes,
        in_stock: productForm.inStock,
      };

      const savePayload = async (payloadSlug: string) => {
        const requestPayload = { ...payload, slug: payloadSlug };
        return productModal === "edit" && editingProduct
          ? supabaseClient
              .from("products")
              .update(requestPayload)
              .or(
                editingProduct.id !== undefined
                  ? `id.eq.${editingProduct.id}`
                  : `slug.eq.${editingProduct.slug}`,
              )
          : supabaseClient.from("products").insert(requestPayload);
      };

      let saveResult = await savePayload(slug);
      let saveError = saveResult.error;

      if (
        saveError &&
        (String((saveError as { code?: unknown }).code ?? "") === "23505")
      ) {
        let randomSlug = `${baseSlug}-${shortSlugSuffix()}`;
        while (existingSlugs.has(randomSlug)) {
          randomSlug = `${baseSlug}-${shortSlugSuffix()}`;
        }
        slug = randomSlug;
        saveResult = await savePayload(slug);
        saveError = saveResult.error;
      }

      if (saveError) {
        setToast(`Product save failed: ${formatSupabaseError(saveError)}`);
        return;
      }

      setProductForm((current) => ({ ...current, imageUrl }));
      closeProductModal();
      setToast(productModal === "edit" ? "Product updated." : "Product added.");
      await fetchProducts();
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : formatSupabaseError(saveError);
      setToast(`Product save failed: ${message}`);
    } finally {
      setSavingProduct(false);
    }
  };

  const toggleProductStock = async (product: ProductRecord) => {
    if (!supabase) return;
    const id = String(product.id ?? product.slug ?? "");
    setUpdatingId(id);
    const nextValue = product.in_stock === false ? true : false;
    const { error: updateError } = await supabase
      .from("products")
      .update({ in_stock: nextValue })
      .or(
        product.id !== undefined
          ? `id.eq.${product.id}`
          : `slug.eq.${product.slug}`,
      );
    setUpdatingId(null);
    if (updateError) {
      setToast(`Stock update failed: ${formatSupabaseError(updateError)}`);
      return;
    }
    setProducts((current) =>
      current.map((entry) => (entry === product ? { ...entry, in_stock: nextValue } : entry)),
    );
  };

  const deleteProductNow = async () => {
    if (!supabase || !deleteProduct) return;
    setUpdatingId(String(deleteProduct.id ?? deleteProduct.slug));
    const { error: deleteError } = await supabase
      .from("products")
      .delete()
      .or(
        deleteProduct.id !== undefined
          ? `id.eq.${deleteProduct.id}`
          : `slug.eq.${deleteProduct.slug}`,
      );
    setUpdatingId(null);
    if (deleteError) {
      setToast(`Delete failed: ${formatSupabaseError(deleteError)}`);
      return;
    }
    setProducts((current) =>
      current.filter((entry) => entry !== deleteProduct),
    );
    setDeleteProduct(null);
    setToast("Product deleted.");
  };

  const imagePreview = imagePreviewUrl || productForm.imageUrl.trim();

  if (!authReady) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#0A0A0A]">
        <LoaderCircle className="animate-spin text-[#D4AF37]" size={28} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-[#F5F2EB]">
      <header className="border-b border-white/10 bg-[#0F0F0F]">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#D4AF37]">
              ABU DUJANA
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl">Admin Dashboard</h1>
          </div>
          <button
            className="flex h-10 items-center gap-2 border border-white/10 px-3 text-xs text-[#9E9A90] transition hover:border-[#D4AF37]/50 hover:text-[#F5F2EB]"
            onClick={logout}
            type="button"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex border-b border-white/10">
          {(["orders", "products", "reviews"] as const).map((tab) => (
            <button
              className={`relative px-4 py-3 text-xs font-bold uppercase tracking-[0.12em] ${
                activeTab === tab ? "text-[#D4AF37]" : "text-[#9E9A90]"
              }`}
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                if (tab === "reviews") void fetchReviews();
              }}
              type="button"
            >
              {tab}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full bg-[#D4AF37]" />
              )}
            </button>
          ))}
        </div>

        {(error || toast) && (
          <div
            className={`mb-5 border px-4 py-3 text-xs ${
              error
                ? "border-red-400/20 bg-red-400/5 text-red-300"
                : "border-[#D4AF37]/20 bg-[#D4AF37]/5 text-[#E5C76B]"
            }`}
            role="alert"
          >
            {error || toast}
          </div>
        )}

        {activeTab === "orders" ? (
          <section>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Total Orders", stats.total],
                ["Pending Orders", stats.pending],
                ["Delivered Orders", stats.delivered],
                ["Total Revenue", formatPKR(stats.revenue)],
              ].map(([label, value]) => (
                <article className="border border-white/10 bg-[#161616] p-5" key={String(label)}>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#9E9A90]">{label}</p>
                  <p className="mt-3 font-display text-3xl text-[#F5F2EB]">{value}</p>
                </article>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <label className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9A90]" size={16} />
                <input
                  className="h-11 w-full border border-white/10 bg-[#161616] pl-10 pr-3 text-sm outline-none placeholder:text-[#777267] focus:border-[#D4AF37]/50"
                  onChange={(event) => setOrderSearch(event.target.value)}
                  placeholder="Search ref, customer, or phone"
                  value={orderSearch}
                />
              </label>
              <div className="relative">
                <select
                  className="h-11 w-full appearance-none border border-white/10 bg-[#161616] px-3 pr-9 text-sm outline-none sm:w-44"
                  onChange={(event) => setOrderStatus(event.target.value as "All" | OrderStatus)}
                  value={orderStatus}
                >
                  {["All", ...orderStatuses].map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#9E9A90]" size={15} />
              </div>
            </div>

            {loadingOrders ? (
              <div className="mt-5 space-y-3">
                {[1, 2, 3].map((item) => (
                  <div className="h-32 animate-pulse border border-white/5 bg-[#161616]" key={item} />
                ))}
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="mt-5 border border-white/10 bg-[#161616] px-6 py-16 text-center text-sm text-[#9E9A90]">
                No orders found.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {filteredOrders.map((order) => {
                  const rawItems = Array.isArray(order.items) ? order.items : [];
                  const status = String(order.status ?? "Pending") as OrderStatus;
                  const phone = cleanPakistanPhone(String(order.phone ?? ""));
                  const message = encodeURIComponent(
                    `Assalamu alaikum ${order.customer_name ?? ""},\n\nThank you for your ABU DUJANA PERFUME order ${order.order_ref ?? ""}. We will confirm and arrange delivery shortly.\n\nOrder total: ${formatPKR(numberValue(order.total_pkr))}\n\nShukriya!`,
                  );
                  const id = String(order.id ?? order.order_ref ?? "");
                  return (
                    <article className="border border-white/10 bg-[#161616] p-4 sm:p-5" key={id}>
                      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                        <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                          <div>
                            <p className="text-[9px] uppercase tracking-[0.14em] text-[#777267]">Order Ref</p>
                            <p className="mt-1 text-sm font-medium text-[#D4AF37]">{order.order_ref ?? "—"}</p>
                            <p className="mt-2 text-[11px] text-[#777267]">
                              {order.created_at ? new Date(order.created_at).toLocaleString() : "Date unavailable"}
                            </p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase tracking-[0.14em] text-[#777267]">Customer</p>
                            <p className="mt-1 text-sm">{order.customer_name ?? "—"}</p>
                            <p className="mt-1 text-xs text-[#9E9A90]">{order.phone ?? "—"}</p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase tracking-[0.14em] text-[#777267]">City / Address</p>
                            <p className="mt-1 text-sm">{order.city ?? "—"}</p>
                            <p className="mt-1 max-w-xs text-xs leading-5 text-[#9E9A90]">{order.address ?? "—"}</p>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase tracking-[0.14em] text-[#777267]">Items</p>
                            <div className="mt-1 space-y-1 text-xs text-[#9E9A90]">
                              {rawItems.length > 0 ? rawItems.map((item, index) => {
                                const record = item as Record<string, unknown>;
                                return (
                                  <p key={index}>
                                    {String(record.name ?? "Item")} ({String(record.size ?? "")}) × {String(record.quantity ?? 1)}
                                  </p>
                                );
                              }) : <p>—</p>}
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-end gap-2 xl:w-[280px] xl:flex-col xl:items-stretch">
                          <div className="flex-1 xl:flex-none">
                            <p className="text-[9px] uppercase tracking-[0.14em] text-[#777267]">Status</p>
                            <select
                              className="mt-1 h-10 w-full border border-white/10 bg-[#0F0F0F] px-3 text-xs outline-none"
                              disabled={updatingId === id || deletingOrderId === id}
                              onChange={(event) => void updateOrderStatus(order, event.target.value as OrderStatus)}
                              value={orderStatuses.includes(status) ? status : "Pending"}
                            >
                              {orderStatuses.map((option) => (
                                <option key={option}>{option}</option>
                              ))}
                            </select>
                          </div>
                          <div className="text-right xl:text-left">
                            <p className="text-[9px] uppercase tracking-[0.14em] text-[#777267]">Total</p>
                            <p className="mt-1 font-display text-xl text-[#F5F2EB]">{formatPKR(numberValue(order.total_pkr))}</p>
                          </div>
                          {phone && (
                            <a
                              className="flex h-10 items-center justify-center gap-2 border border-[#25D366]/30 px-3 text-xs text-[#75DDA0] transition hover:bg-[#25D366]/10"
                              href={`https://wa.me/${phone}?text=${message}`}
                              rel="noreferrer"
                              target="_blank"
                            >
                              <ExternalLink size={13} />
                              WhatsApp
                            </a>
                          )}
                          <button
                            aria-label={`Delete order ${order.order_ref ?? id}`}
                            className="flex h-11 items-center justify-center gap-2 border border-red-400/25 px-3 text-xs text-red-300 transition hover:border-red-400/50 hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={deletingOrderId === id || updatingId === id}
                            onClick={() => void deleteOrder(order)}
                            type="button"
                          >
                            {deletingOrderId === id ? (
                              <LoaderCircle aria-hidden="true" className="animate-spin" size={14} />
                            ) : (
                              <Trash2 aria-hidden="true" size={14} />
                            )}
                            {deletingOrderId === id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : activeTab === "products" ? (
          <section>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#9E9A90]">Catalog</p>
                <p className="mt-1 font-display text-2xl">{products.length} perfumes</p>
              </div>
              <button
                className="flex h-11 items-center gap-2 bg-[#D4AF37] px-4 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0A0A0A]"
                onClick={openAddProduct}
                type="button"
              >
                <PackagePlus size={16} />
                <span className="hidden sm:inline">Add Perfume</span>
              </button>
            </div>

            {loadingProducts ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((item) => (
                  <div className="h-72 animate-pulse border border-white/5 bg-[#161616]" key={item} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="mt-5 border border-white/10 bg-[#161616] px-6 py-16 text-center text-sm text-[#9E9A90]">
                No products found.
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => {
                  const sizes = getProductSizeEntries(product);
                  const id = String(product.id ?? product.slug ?? "");
                  return (
                    <article className="overflow-hidden border border-white/10 bg-[#161616]" key={id}>
                      <div
                        className="relative h-44 overflow-hidden"
                        style={{
                          background: "radial-gradient(ellipse at center, rgba(212, 175, 55, 0.08), transparent 70%), #0a0a0a",
                        }}
                      >
                        {product.image_url ? (
                          <FramelessPerfumeImage
                            alt={String(product.name ?? "Perfume")}
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            src={String(product.image_url)}
                            variant="card"
                          />
                        ) : (
                          <div className="grid h-full place-items-center text-[#777267]">
                            <Box size={28} />
                          </div>
                        )}
                        <div className="absolute left-3 top-3 flex flex-col items-start gap-1">
                          {product.is_hot === true && (
                            <span className="border border-[#D4AF37]/35 bg-[#0A0A0A]/80 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#E5C76B]">
                              Hot / Slider
                            </span>
                          )}
                          <span className={`border px-2 py-1 text-[9px] font-bold uppercase tracking-[0.12em] ${
                            product.show_in_catalog === false
                              ? "border-white/10 bg-[#0A0A0A]/80 text-[#9E9A90]"
                              : "border-[#D4AF37]/25 bg-[#0A0A0A]/80 text-[#D4AF37]"
                          }`}>
                            {product.show_in_catalog === false ? "Hidden from catalog" : "In catalog"}
                          </span>
                        </div>
                        <span className={`absolute right-3 top-3 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] ${
                          product.in_stock !== false
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-red-400/15 text-red-300"
                        }`}>
                          {product.in_stock !== false ? "In Stock" : "Out of Stock"}
                        </span>
                      </div>
                      <div className="p-4">
                        <p className="text-[9px] uppercase tracking-[0.14em] text-[#D4AF37]">
                          {product.category && product.category !== "Unisex" && `${product.category} · `}
                          {product.fragrance_family ?? product.family ?? "Fresh"}
                        </p>
                        <h3 className="mt-1 font-display text-2xl">{product.name}</h3>
                        <p className="mt-3 text-xs leading-5 text-[#9E9A90]">
                          {sizes.length > 0
                            ? sizes
                                .map((size) => `${size.label}: ${formatPKR(size.price)}`)
                                .join(" · ")
                            : "No sizes set"}
                        </p>
                        <div className="mt-4 grid grid-cols-3 gap-2">
                          <button
                            className="flex h-9 items-center justify-center gap-1 border border-white/10 text-[10px] text-[#9E9A90] hover:text-[#F5F2EB]"
                            onClick={() => openEditProduct(product)}
                            type="button"
                          >
                            <Edit3 size={12} />
                            Edit
                          </button>
                          <button
                            className={`h-9 border text-[9px] font-bold uppercase tracking-[0.06em] ${
                              product.in_stock !== false
                                ? "border-amber-400/20 text-amber-300"
                                : "border-emerald-400/20 text-emerald-300"
                            }`}
                            disabled={updatingId === id}
                            onClick={() => void toggleProductStock(product)}
                            type="button"
                          >
                            {product.in_stock !== false ? "Out of Stock" : "In Stock"}
                          </button>
                          <button
                            className="flex h-9 items-center justify-center gap-1 border border-red-400/20 text-[10px] text-red-300"
                            onClick={() => setDeleteProduct(product)}
                            type="button"
                          >
                            <Trash2 size={12} />
                            Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <section>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#9E9A90]">
                  Customer feedback
                </p>
                <h2 className="mt-1 font-display text-2xl">Reviews</h2>
              </div>
              <span className="text-xs text-[#9E9A90]">
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </span>
            </div>

            {loadingReviews ? (
              <div className="mt-5 space-y-3">
                {[1, 2, 3].map((item) => (
                  <div
                    className="h-32 animate-pulse border border-white/5 bg-[#161616]"
                    key={item}
                  />
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="mt-5 border border-white/10 bg-[#161616] px-6 py-16 text-center text-sm text-[#9E9A90]">
                No reviews found.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {reviews.map((review) => {
                  const rowId = String(review.id);
                  const productName =
                    products.find(
                      (product) =>
                        String(product.id ?? product.slug ?? "") ===
                        review.product_id,
                    )?.name ?? review.product_id;
                  return (
                    <article
                      className="border border-white/10 bg-[#161616] p-4 sm:p-5"
                      key={rowId}
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <p className="text-sm font-medium text-[#F5F2EB]">
                              {review.customer_name}
                            </p>
                            <ReviewStars rating={review.rating} />
                            <span className="text-xs text-[#9E9A90]">
                              {review.rating}/5
                            </span>
                          </div>
                          <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-[#D4AF37]">
                            {productName}
                          </p>
                          <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#C9C5BC]">
                            {review.comment}
                          </p>
                          <p className="mt-3 text-[10px] text-[#777267]">
                            {new Date(review.created_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <button
                            className="h-10 border border-[#D4AF37]/30 px-4 text-xs text-[#D4AF37] transition hover:bg-[#D4AF37]/10 disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={
                              review.is_approved || reviewActionId !== null
                            }
                            onClick={() => void approveReview(review)}
                            type="button"
                          >
                            {reviewActionId === rowId
                              ? "Saving..."
                              : review.is_approved
                                ? "Approved"
                                : "Approve"}
                          </button>
                          <button
                            className="h-10 border border-red-400/25 px-4 text-xs text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={reviewActionId !== null}
                            onClick={() => void deleteReview(review)}
                            type="button"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      {productModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !savingProduct && !uploadingImage) {
            closeProductModal();
          }
        }}>
          <section aria-modal="true" role="dialog" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-white/10 bg-[#161616] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="font-display text-2xl">
                {productModal === "edit" ? "Edit Perfume" : "Add New Perfume"}
              </h2>
              <button
                aria-label="Close"
                className="grid h-9 w-9 place-items-center text-[#9E9A90] hover:text-[#F5F2EB]"
                disabled={savingProduct || uploadingImage}
                onClick={closeProductModal}
                type="button"
              >
                <X size={18} />
              </button>
            </div>
            <form className="grid gap-4 p-5 sm:grid-cols-2" onSubmit={saveProduct}>
              {[
                ["name", "Name", "text"],
                ["slug", "Slug (auto-generated)", "text"],
              ].map(([field, label, type]) => (
                <label className="text-xs text-[#9E9A90]" key={field}>
                  {label}
                  <input
                    className="mt-2 h-11 w-full border border-white/10 bg-[#0F0F0F] px-3 text-sm text-[#F5F2EB] outline-none focus:border-[#D4AF37]/50"
                    onChange={(event) =>
                      setProductForm((current) => ({
                        ...current,
                        [field]: field === "slug" && event.target.value === ""
                          ? ""
                          : event.target.value,
                        ...(field === "name" && !editingProduct
                          ? { slug: slugify(event.target.value) }
                          : {}),
                      }))
                    }
                    required={field === "name"}
                    type={type}
                    value={productForm[field as "name" | "slug"]}
                  />
                </label>
              ))}
              <label className="text-xs text-[#9E9A90]">
                Category
                <select
                  className="mt-2 h-11 w-full border border-white/10 bg-[#0F0F0F] px-3 text-sm"
                  onChange={(event) => setProductForm((current) => ({ ...current, category: event.target.value as ProductForm["category"] }))}
                  value={productForm.category === "Unisex" ? "" : productForm.category}
                >
                  {productForm.category === "Unisex" && (
                    <option disabled value="">Select category</option>
                  )}
                  {["Men", "Women", "Attar"].map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs text-[#9E9A90]">
                Fragrance Family
                <select
                  className="mt-2 h-11 w-full border border-white/10 bg-[#0F0F0F] px-3 text-sm"
                  onChange={(event) => setProductForm((current) => ({ ...current, fragranceFamily: event.target.value as ProductForm["fragranceFamily"] }))}
                  value={productForm.fragranceFamily}
                >
                  {["Oud", "Woody", "Fresh", "Floral", "Oriental"].map((family) => (
                    <option key={family}>{family}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs text-[#9E9A90] sm:col-span-2">
                Description
                <textarea
                  className="mt-2 min-h-[90px] w-full resize-y border border-white/10 bg-[#0F0F0F] px-3 py-3 text-sm outline-none"
                  onChange={(event) => setProductForm((current) => ({ ...current, description: event.target.value }))}
                  value={productForm.description}
                />
              </label>
              {[
                ["topNotes", "Top Notes"],
                ["heartNotes", "Heart Notes"],
                ["baseNotes", "Base Notes"],
              ].map(([field, label]) => (
                <label className="text-xs text-[#9E9A90]" key={field}>
                  {label}
                  <input
                    className="mt-2 h-11 w-full border border-white/10 bg-[#0F0F0F] px-3 text-sm"
                    onChange={(event) => setProductForm((current) => ({ ...current, [field]: event.target.value }))}
                    placeholder="Saffron, Oud"
                    value={productForm[field as "topNotes" | "heartNotes" | "baseNotes"]}
                  />
                </label>
              ))}
              <div className="space-y-3 text-xs text-[#9E9A90] sm:col-span-2">
                <p>Product Photo</p>
                <div
                  className="relative h-44 overflow-hidden"
                  style={{
                    background: "radial-gradient(ellipse at center, rgba(212, 175, 55, 0.08), transparent 70%), #0a0a0a",
                  }}
                >
                  {imagePreview ? (
                    <FramelessPerfumeImage
                      alt={`${productForm.name || "Product"} photo preview`}
                      sizes="(max-width: 640px) 100vw, 672px"
                      src={imagePreview}
                      variant="card"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-[#777267]">
                      <Box size={32} />
                    </div>
                  )}
                  {(uploadingImage || (savingProduct && selectedImage !== null)) && (
                    <div className="absolute inset-0 grid place-items-center bg-black/60 text-[#D4AF37]">
                      <LoaderCircle aria-label="Uploading photo" className="animate-spin" size={28} />
                    </div>
                  )}
                </div>
                <input
                  accept="image/*"
                  aria-label="Choose product photo"
                  className="sr-only"
                  onChange={handleImageSelection}
                  ref={imageInputRef}
                  type="file"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    className="flex min-h-11 items-center gap-2 border border-white/15 px-4 text-xs text-[#F5F2EB] transition hover:border-[#D4AF37]/60 disabled:opacity-60"
                    disabled={savingProduct || uploadingImage}
                    onClick={() => imageInputRef.current?.click()}
                    type="button"
                  >
                    <ImagePlus size={15} />
                    {imagePreview ? "Change Photo" : "Choose Photo"}
                  </button>
                  {selectedImage && (
                    <button
                      className="flex min-h-11 items-center gap-2 bg-[#D4AF37] px-4 text-xs font-bold text-[#0A0A0A] disabled:opacity-60"
                      disabled={savingProduct || uploadingImage}
                      onClick={() => void uploadSelectedImage()}
                      type="button"
                    >
                      {uploadingImage && <LoaderCircle className="animate-spin" size={14} />}
                      {uploadingImage ? "Uploading..." : "Upload Photo"}
                    </button>
                  )}
                </div>
                {selectedImage && (
                  <p className="truncate text-[11px] text-[#9E9A90]">
                    Selected: {selectedImage.name}
                  </p>
                )}
                <p className="text-[11px] text-[#777267]">
                  JPEG, PNG, or WebP · Maximum 5 MB
                </p>
                <label className="block text-xs text-[#9E9A90]">
                  Image URL (optional fallback)
                  <input
                    className="mt-2 h-11 w-full border border-white/10 bg-[#0F0F0F] px-3 text-sm"
                    onChange={(event) => {
                      clearSelectedImage();
                      setProductForm((current) => ({
                        ...current,
                        imageUrl: event.target.value,
                      }));
                    }}
                    placeholder="https://..."
                    type="url"
                    value={productForm.imageUrl}
                  />
                </label>
              </div>
              <div className="space-y-3 sm:col-span-2">
                <div>
                  <h3 className="text-xs font-medium text-[#F5F2EB]">
                    Sizes &amp; Prices
                  </h3>
                  <p className="mt-1 text-[11px] text-[#9E9A90]">
                    Set the exact price for each available size.
                  </p>
                </div>
                {productForm.sizes.map((size, index) => (
                  <div
                    className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2"
                    key={index}
                  >
                    <label className="min-w-0 text-[11px] text-[#9E9A90]">
                      Size (ml)
                      <input
                        className="mt-1 h-11 w-full border border-white/10 bg-[#0F0F0F] px-3 text-sm text-[#F5F2EB]"
                        onChange={(event) =>
                          setProductForm((current) => ({
                            ...current,
                            sizes: current.sizes.map((entry, entryIndex) =>
                              entryIndex === index
                                ? { ...entry, label: event.target.value }
                                : entry,
                            ),
                          }))
                        }
                        placeholder="10ml"
                        required
                        type="text"
                        value={size.label}
                      />
                    </label>
                    <label className="min-w-0 text-[11px] text-[#9E9A90]">
                      Price (PKR)
                      <input
                        className="mt-1 h-11 w-full border border-white/10 bg-[#0F0F0F] px-3 text-sm text-[#F5F2EB]"
                        min="0.01"
                        onChange={(event) =>
                          setProductForm((current) => ({
                            ...current,
                            sizes: current.sizes.map((entry, entryIndex) =>
                              entryIndex === index
                                ? { ...entry, price: event.target.value }
                                : entry,
                            ),
                          }))
                        }
                        placeholder="500"
                        required
                        step="any"
                        type="number"
                        value={size.price}
                      />
                    </label>
                    <button
                      aria-label={`Remove size ${size.label || index + 1}`}
                      className="h-11 border border-red-400/20 px-3 text-xs text-red-300 transition hover:bg-red-400/10"
                      onClick={() =>
                        setProductForm((current) => ({
                          ...current,
                          sizes: current.sizes.filter(
                            (_, entryIndex) => entryIndex !== index,
                          ),
                        }))
                      }
                      type="button"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  className="min-h-10 border border-[#D4AF37]/30 px-3 text-xs text-[#E5C76B] transition hover:bg-[#D4AF37]/10"
                  onClick={() =>
                    setProductForm((current) => ({
                      ...current,
                      sizes: [...current.sizes, { label: "", price: "" }],
                    }))
                  }
                  type="button"
                >
                  + Add Size
                </button>
              </div>
              <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
                <label className="flex min-h-16 cursor-pointer items-start gap-3 border border-white/10 bg-[#0F0F0F] p-3">
                  <input
                    checked={productForm.isHot}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#D4AF37]"
                    onChange={(event) =>
                      setProductForm((current) => ({
                        ...current,
                        isHot: event.target.checked,
                      }))
                    }
                    type="checkbox"
                  />
                  <span>
                    <span className="block text-xs font-medium text-[#F5F2EB]">
                      Top Hero Slider (Hot Product)
                    </span>
                    <span className="mt-1 block text-[11px] leading-4 text-[#9E9A90]">
                      Include this perfume in the Hero bottle slider.
                    </span>
                  </span>
                </label>
                <label className="flex min-h-16 cursor-pointer items-start gap-3 border border-white/10 bg-[#0F0F0F] p-3">
                  <input
                    checked={productForm.showInCatalog}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#D4AF37]"
                    onChange={(event) =>
                      setProductForm((current) => ({
                        ...current,
                        showInCatalog: event.target.checked,
                      }))
                    }
                    type="checkbox"
                  />
                  <span>
                    <span className="block text-xs font-medium text-[#F5F2EB]">
                      Regular Catalog List
                    </span>
                    <span className="mt-1 block text-[11px] leading-4 text-[#9E9A90]">
                      Show this perfume in the collection grid.
                    </span>
                  </span>
                </label>
              </div>
              <label className="flex items-center gap-3 text-xs text-[#9E9A90] sm:col-span-2">
                <input
                  checked={productForm.inStock}
                  className="h-4 w-4 accent-[#D4AF37]"
                  onChange={(event) => setProductForm((current) => ({ ...current, inStock: event.target.checked }))}
                  type="checkbox"
                />
                In Stock
              </label>
              <div className="flex justify-end gap-2 sm:col-span-2">
                <button
                  className="h-11 border border-white/10 px-4 text-xs text-[#9E9A90]"
                  disabled={savingProduct || uploadingImage}
                  onClick={closeProductModal}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="flex h-11 items-center gap-2 bg-[#D4AF37] px-5 text-xs font-bold text-[#0A0A0A] disabled:opacity-60"
                  disabled={savingProduct || uploadingImage}
                  type="submit"
                >
                  {savingProduct && <LoaderCircle className="animate-spin" size={14} />}
                  {savingProduct && selectedImage
                    ? "Uploading & saving..."
                    : savingProduct
                      ? "Saving..."
                      : productModal === "edit"
                        ? "Save Changes"
                        : "Add Perfume"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deleteProduct && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/75 p-4">
          <section className="w-full max-w-sm border border-white/10 bg-[#161616] p-6" role="dialog" aria-modal="true">
            <h2 className="font-display text-2xl">Delete {deleteProduct.name}?</h2>
            <p className="mt-3 text-sm leading-6 text-[#9E9A90]">
              This permanently removes the perfume from your catalog.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                className="h-10 border border-white/10 px-4 text-xs text-[#9E9A90]"
                onClick={() => setDeleteProduct(null)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="h-10 bg-red-500 px-4 text-xs font-bold text-white"
                disabled={updatingId === String(deleteProduct.id ?? deleteProduct.slug)}
                onClick={() => void deleteProductNow()}
                type="button"
              >
                Delete
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
