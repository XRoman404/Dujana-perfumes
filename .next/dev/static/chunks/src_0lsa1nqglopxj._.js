(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/context/CartContext.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "CartProvider",
    ()=>CartProvider,
    "useCart",
    ()=>useCart
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabase$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/supabase.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$perfumes$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/data/perfumes.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
const CartContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
const STORAGE_KEY = "abu-dujana-cart";
const emptyCart = [];
let cartItems = emptyCart;
let cartInitialized = false;
const cartListeners = new Set();
function parseCartItems(value) {
    if (!Array.isArray(value)) return null;
    const parsed = [];
    for (const candidate of value){
        if (!candidate || typeof candidate !== "object") return null;
        const item = candidate;
        if (typeof item.perfumeId !== "string" || typeof item.size !== "string" || typeof item.quantity !== "number" || !Number.isInteger(item.quantity) || item.quantity < 1) {
            return null;
        }
        let unitPrice;
        if (item.unitPrice === undefined) {
            const fallbackPerfume = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$perfumes$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["perfumes"].find((perfume)=>perfume.id === item.perfumeId);
            const legacyPrice = fallbackPerfume?.prices[item.size];
            if (typeof legacyPrice !== "number" || legacyPrice <= 0) return null;
            unitPrice = legacyPrice;
        } else if (typeof item.unitPrice === "number" && Number.isFinite(item.unitPrice) && item.unitPrice > 0) {
            unitPrice = item.unitPrice;
        } else {
            return null;
        }
        parsed.push({
            perfumeId: item.perfumeId,
            size: item.size,
            unitPrice,
            quantity: item.quantity
        });
    }
    return parsed;
}
function getCartSnapshot() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    if (!cartInitialized) {
        cartInitialized = true;
        try {
            const saved = window.localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = parseCartItems(JSON.parse(saved));
                if (parsed) {
                    cartItems = parsed;
                    if (JSON.stringify(parsed) !== saved) {
                        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
                    }
                } else {
                    console.error("Saved cart data is invalid and was ignored.");
                }
            }
        } catch (error) {
            console.error("Unable to read the saved cart.", error);
        }
    }
    return cartItems;
}
function getServerCartSnapshot() {
    return emptyCart;
}
function subscribeToCart(listener) {
    cartListeners.add(listener);
    const handleStorage = (event)=>{
        if (event.key !== STORAGE_KEY && event.key !== null) return;
        try {
            const parsed = parseCartItems(event.newValue ? JSON.parse(event.newValue) : []);
            if (parsed) {
                cartItems = parsed;
                listener();
            } else {
                console.error("Updated saved cart data is invalid and was ignored.");
            }
        } catch (error) {
            console.error("Unable to read the updated saved cart.", error);
        }
    };
    window.addEventListener("storage", handleStorage);
    return ()=>{
        cartListeners.delete(listener);
        window.removeEventListener("storage", handleStorage);
    };
}
function updateCartItems(updater) {
    cartItems = updater(getCartSnapshot());
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
        console.error("Unable to save the cart.", error);
    }
    cartListeners.forEach((listener)=>listener());
}
function CartProvider({ children }) {
    _s();
    const items = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSyncExternalStore"])(subscribeToCart, getCartSnapshot, getServerCartSnapshot);
    const [isCartOpen, setIsCartOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [catalog, setCatalog] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$perfumes$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["perfumes"]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "CartProvider.useEffect": ()=>{
            let active = true;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabase$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fetchCatalogProducts"])().then({
                "CartProvider.useEffect": (products)=>{
                    if (active) setCatalog(products);
                }
            }["CartProvider.useEffect"]);
            return ({
                "CartProvider.useEffect": ()=>{
                    active = false;
                }
            })["CartProvider.useEffect"];
        }
    }["CartProvider.useEffect"], []);
    const addItem = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "CartProvider.useCallback[addItem]": (perfumeId, size, unitPrice)=>{
            if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
                throw new Error("Cart item price must be greater than zero.");
            }
            updateCartItems({
                "CartProvider.useCallback[addItem]": (current)=>{
                    const match = current.find({
                        "CartProvider.useCallback[addItem].match": (item)=>item.perfumeId === perfumeId && item.size === size && item.unitPrice === unitPrice
                    }["CartProvider.useCallback[addItem].match"]);
                    if (match) {
                        return current.map({
                            "CartProvider.useCallback[addItem]": (item)=>item === match ? {
                                    ...item,
                                    quantity: item.quantity + 1
                                } : item
                        }["CartProvider.useCallback[addItem]"]);
                    }
                    return [
                        ...current,
                        {
                            perfumeId,
                            size,
                            unitPrice,
                            quantity: 1
                        }
                    ];
                }
            }["CartProvider.useCallback[addItem]"]);
        }
    }["CartProvider.useCallback[addItem]"], []);
    const removeItem = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "CartProvider.useCallback[removeItem]": (perfumeId, size, unitPrice)=>{
            updateCartItems({
                "CartProvider.useCallback[removeItem]": (current)=>current.filter({
                        "CartProvider.useCallback[removeItem]": (item)=>item.perfumeId !== perfumeId || item.size !== size || item.unitPrice !== unitPrice
                    }["CartProvider.useCallback[removeItem]"])
            }["CartProvider.useCallback[removeItem]"]);
        }
    }["CartProvider.useCallback[removeItem]"], []);
    const updateQuantity = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "CartProvider.useCallback[updateQuantity]": (perfumeId, size, unitPrice, quantity)=>{
            if (quantity < 1) {
                removeItem(perfumeId, size, unitPrice);
                return;
            }
            updateCartItems({
                "CartProvider.useCallback[updateQuantity]": (current)=>current.map({
                        "CartProvider.useCallback[updateQuantity]": (item)=>item.perfumeId === perfumeId && item.size === size && item.unitPrice === unitPrice ? {
                                ...item,
                                quantity
                            } : item
                    }["CartProvider.useCallback[updateQuantity]"])
            }["CartProvider.useCallback[updateQuantity]"]);
        }
    }["CartProvider.useCallback[updateQuantity]"], [
        removeItem
    ]);
    const clearCart = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "CartProvider.useCallback[clearCart]": ()=>updateCartItems({
                "CartProvider.useCallback[clearCart]": ()=>[]
            }["CartProvider.useCallback[clearCart]"])
    }["CartProvider.useCallback[clearCart]"], []);
    const itemCount = items.reduce((total, item)=>total + item.quantity, 0);
    const subtotal = items.reduce((total, item)=>total + item.unitPrice * item.quantity, 0);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "CartProvider.useMemo[value]": ()=>({
                items,
                itemCount,
                subtotal,
                isCartOpen,
                catalog,
                addItem,
                removeItem,
                updateQuantity,
                clearCart,
                openCart: ({
                    "CartProvider.useMemo[value]": ()=>setIsCartOpen(true)
                })["CartProvider.useMemo[value]"],
                closeCart: ({
                    "CartProvider.useMemo[value]": ()=>setIsCartOpen(false)
                })["CartProvider.useMemo[value]"]
            })
    }["CartProvider.useMemo[value]"], [
        items,
        itemCount,
        subtotal,
        isCartOpen,
        catalog,
        addItem,
        removeItem,
        updateQuantity,
        clearCart
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(CartContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/src/context/CartContext.tsx",
        lineNumber: 259,
        columnNumber: 10
    }, this);
}
_s(CartProvider, "TqYhNFRSimGU5hUi8IOo9irdx3U=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSyncExternalStore"]
    ];
});
_c = CartProvider;
function useCart() {
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(CartContext);
    if (!context) {
        throw new Error("useCart must be used within a CartProvider.");
    }
    return context;
}
_s1(useCart, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "CartProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/data/perfumes.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "perfumes",
    ()=>perfumes
]);
const perfumes = [
    {
        id: "oud-al-sultan",
        name: "Oud Al Sultan",
        subtitle: "A royal signature",
        description: "A confident, deeply resonant oud softened with glowing amber. Made for evenings that deserve to be remembered.",
        category: "Men",
        family: "Oud",
        notes: {
            top: [
                "Saffron",
                "Cardamom"
            ],
            middle: [
                "Cambodian oud",
                "Rose"
            ],
            base: [
                "Amber",
                "Sandalwood",
                "Musk"
            ]
        },
        lastingHours: "12–14 hours",
        projection: "Powerful",
        prices: {
            "50ml": 4200,
            "100ml": 7600,
            "12ml Attar": 1800
        },
        accent: "#9d6c3e",
        featured: true
    },
    {
        id: "noor-e-shab",
        name: "Noor-e-Shab",
        subtitle: "Light after dark",
        description: "Velvety white florals meet a tender, skin-close musk in a graceful scent that moves effortlessly from day to night.",
        category: "Women",
        family: "Floral",
        notes: {
            top: [
                "Bergamot",
                "Pear"
            ],
            middle: [
                "Jasmine",
                "Orange blossom"
            ],
            base: [
                "White musk",
                "Vanilla",
                "Cedar"
            ]
        },
        lastingHours: "10–12 hours",
        projection: "Moderate",
        prices: {
            "50ml": 3800,
            "100ml": 6900,
            "12ml Attar": 1600
        },
        accent: "#b48779",
        featured: true
    },
    {
        id: "sandal-royale",
        name: "Sandal Royale",
        subtitle: "Quietly unforgettable",
        description: "Creamy Mysore-inspired sandalwood with a warm, polished finish. A composed companion for every season.",
        category: "Unisex",
        family: "Woody",
        notes: {
            top: [
                "Pink pepper",
                "Bergamot"
            ],
            middle: [
                "Sandalwood",
                "Iris"
            ],
            base: [
                "Vetiver",
                "Tonka bean",
                "Amber"
            ]
        },
        lastingHours: "10–12 hours",
        projection: "Strong",
        prices: {
            "50ml": 4000,
            "100ml": 7200,
            "12ml Attar": 1700
        },
        accent: "#8a7152",
        featured: true
    },
    {
        id: "citrus-majlis",
        name: "Citrus Majlis",
        subtitle: "A fresh welcome",
        description: "Bright citrus and aromatic herbs open into a smooth woody heart: crisp, uplifting, and always impeccably dressed.",
        category: "Men",
        family: "Fresh",
        notes: {
            top: [
                "Lemon",
                "Mandarin",
                "Mint"
            ],
            middle: [
                "Neroli",
                "Lavender"
            ],
            base: [
                "Vetiver",
                "Musk",
                "Cedar"
            ]
        },
        lastingHours: "8–10 hours",
        projection: "Strong",
        prices: {
            "50ml": 3500,
            "100ml": 6400,
            "12ml Attar": 1500
        },
        accent: "#9b9a63"
    },
    {
        id: "amber-veil",
        name: "Amber Veil",
        subtitle: "Warmth, woven close",
        description: "A glowing oriental blend of golden amber, soft spice, and sweet resins with a beautifully lingering trail.",
        category: "Women",
        family: "Oriental",
        notes: {
            top: [
                "Pink pepper",
                "Mandarin"
            ],
            middle: [
                "Rose",
                "Cinnamon"
            ],
            base: [
                "Amber",
                "Benzoin",
                "Vanilla"
            ]
        },
        lastingHours: "12–14 hours",
        projection: "Strong",
        prices: {
            "50ml": 3900,
            "100ml": 7100,
            "12ml Attar": 1700
        },
        accent: "#ad7952"
    },
    {
        id: "deccan-oud",
        name: "Deccan Oud",
        subtitle: "Rooted in tradition",
        description: "Smoky woods and earthy oud recall the warmth of a well-loved majlis, grounded by leather and precious resins.",
        category: "Unisex",
        family: "Oud",
        notes: {
            top: [
                "Black pepper",
                "Nutmeg"
            ],
            middle: [
                "Oud",
                "Leather",
                "Patchouli"
            ],
            base: [
                "Incense",
                "Labdanum",
                "Musk"
            ]
        },
        lastingHours: "12–14 hours",
        projection: "Powerful",
        prices: {
            "50ml": 4400,
            "100ml": 7900,
            "12ml Attar": 1900
        },
        accent: "#735444"
    },
    {
        id: "gul-e-gulab",
        name: "Gul-e-Gulab",
        subtitle: "Rose, reimagined",
        description: "Freshly gathered rose petals, touched with saffron and pale woods for a modern floral with a timeless heart.",
        category: "Women",
        family: "Floral",
        notes: {
            top: [
                "Lychee",
                "Saffron"
            ],
            middle: [
                "Damask rose",
                "Peony"
            ],
            base: [
                "Cashmere wood",
                "Musk",
                "Amber"
            ]
        },
        lastingHours: "10–12 hours",
        projection: "Moderate",
        prices: {
            "50ml": 3700,
            "100ml": 6700,
            "12ml Attar": 1600
        },
        accent: "#a86f75"
    },
    {
        id: "musk-e-safa",
        name: "Musk-e-Safa",
        subtitle: "The art of simplicity",
        description: "Clean, luminous musk with a delicate citrus lift and a soft, comforting dry-down. Your everyday, elevated.",
        category: "Unisex",
        family: "Fresh",
        notes: {
            top: [
                "Bergamot",
                "Aldehydes"
            ],
            middle: [
                "White flowers",
                "Clary sage"
            ],
            base: [
                "White musk",
                "Blonde woods",
                "Tonka"
            ]
        },
        lastingHours: "8–10 hours",
        projection: "Intimate",
        prices: {
            "50ml": 3300,
            "100ml": 6000,
            "12ml Attar": 1400
        },
        accent: "#8b9b8e"
    }
];
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/supabase.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "fetchCatalogProducts",
    ()=>fetchCatalogProducts,
    "formatSupabaseError",
    ()=>formatSupabaseError,
    "isSupabaseConfigured",
    ()=>isSupabaseConfigured,
    "supabase",
    ()=>supabase,
    "uploadProductImage",
    ()=>uploadProductImage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@supabase/supabase-js/dist/index.mjs [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$perfumes$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/data/perfumes.ts [app-client] (ecmascript)");
;
;
const supabaseUrl = ("TURBOPACK compile-time value", "https://tdfkbkbvrcouydhclilc.supabase.co")?.trim();
const supabaseAnonKey = ("TURBOPACK compile-time value", "sb_publishable_w-mQGScAFDpRG--HyZ-_2A_eLT6a6BS")?.trim();
function isValidSupabaseUrl(value) {
    if (!value) return false;
    try {
        const url = new URL(value);
        return (url.protocol === "https:" || url.protocol === "http:") && Boolean(url.hostname);
    } catch  {
        return false;
    }
}
function isValidSupabaseKey(value) {
    if (!value) return false;
    const normalized = value.toLowerCase();
    if (normalized.includes("your-") || normalized.includes("example") || normalized.includes("replace")) {
        return false;
    }
    return value.startsWith("sb_publishable_") || value.startsWith("eyJ") || value.length >= 20;
}
const isSupabaseConfigured = isValidSupabaseUrl(supabaseUrl) && isValidSupabaseKey(supabaseAnonKey);
const supabase = isSupabaseConfigured && supabaseUrl && supabaseAnonKey ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createClient"])(supabaseUrl, supabaseAnonKey) : null;
const PRODUCT_IMAGE_BUCKET = "product-images";
const MAX_PRODUCT_IMAGE_SIZE = 5 * 1024 * 1024;
const PRODUCT_IMAGE_EXTENSIONS = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
};
async function uploadProductImage(file) {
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
    const { error } = await supabase.storage.from(PRODUCT_IMAGE_BUCKET).upload(filePath, file, {
        contentType: file.type,
        upsert: false
    });
    if (error) {
        throw new Error(`Image upload failed: ${formatSupabaseError(error)}`);
    }
    const { data } = supabase.storage.from(PRODUCT_IMAGE_BUCKET).getPublicUrl(filePath);
    return data.publicUrl;
}
const categories = [
    "Men",
    "Women",
    "Unisex",
    "Attar"
];
const families = [
    "Oud",
    "Woody",
    "Oriental",
    "Fresh",
    "Floral"
];
function formatSupabaseError(error) {
    if (!error || typeof error !== "object") {
        return "Unknown Supabase error";
    }
    const details = error;
    const message = typeof details.message === "string" ? details.message : "Unknown error";
    const code = typeof details.code === "string" || typeof details.code === "number" ? String(details.code) : null;
    const detail = typeof details.details === "string" ? details.details : null;
    return [
        message,
        code ? `code=${code}` : null,
        detail ? `details=${detail}` : null
    ].filter(Boolean).join(" | ");
}
function textArray(value) {
    if (Array.isArray(value)) {
        return value.filter((item)=>typeof item === "string");
    }
    if (typeof value === "string") {
        return value.split(",").map((item)=>item.trim()).filter(Boolean);
    }
    return [];
}
function numberValue(...values) {
    for (const value of values){
        if (typeof value === "number" && Number.isFinite(value)) return value;
        if (typeof value === "string" && value.trim()) {
            const parsed = Number(value);
            if (Number.isFinite(parsed)) return parsed;
        }
    }
    return 0;
}
function mapRecord(record) {
    const id = String(record.slug ?? record.id ?? record.perfume_id ?? "").trim();
    const name = String(record.name ?? record.title ?? "").trim();
    if (!id || !name) return null;
    const categoryValue = String(record.category ?? "Unisex");
    const category = categories.includes(categoryValue) ? categoryValue : "Unisex";
    const familyValue = String(record.family ?? record.fragrance_family ?? "Fresh");
    const family = families.includes(familyValue) ? familyValue : "Fresh";
    const pricesRecord = record.prices && typeof record.prices === "object" ? record.prices : null;
    const storedPrices = {};
    if (Array.isArray(record.sizes)) {
        for (const entry of record.sizes){
            if (!entry || typeof entry !== "object") continue;
            const sizeRecord = entry;
            const label = String(sizeRecord.label ?? sizeRecord.size ?? "").trim();
            const price = numberValue(sizeRecord.price ?? sizeRecord.price_pkr);
            if (label && price > 0) storedPrices[label] = price;
        }
    }
    const prices = Object.keys(storedPrices).length > 0 ? storedPrices : {};
    if (Object.keys(prices).length === 0) {
        if (pricesRecord) {
            for (const [label, rawPrice] of Object.entries(pricesRecord)){
                const price = numberValue(rawPrice);
                if (label.trim() && price > 0) prices[label.trim()] = price;
            }
        }
        const legacyPrices = {
            "50ml": record.price_50ml,
            "100ml": record.price_100ml,
            "12ml Attar": record.price_attar
        };
        for (const [label, rawPrice] of Object.entries(legacyPrices)){
            const price = numberValue(rawPrice);
            if (price > 0 && prices[label] === undefined) prices[label] = price;
        }
    }
    const notes = record.notes && typeof record.notes === "object" ? record.notes : null;
    const topNotes = textArray(record.top_notes ?? record.topNotes ?? notes?.top);
    const middleNotes = textArray(record.middle_notes ?? record.heart_notes ?? record.middleNotes ?? notes?.middle);
    const baseNotes = textArray(record.base_notes ?? record.baseNotes ?? notes?.base);
    const projectionValue = String(record.projection ?? "Moderate");
    const projection = [
        "Intimate",
        "Moderate",
        "Strong",
        "Powerful"
    ].includes(projectionValue) ? projectionValue : "Moderate";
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
            base: baseNotes
        },
        lastingHours: String(record.lasting_hours ?? record.lastingHours ?? ""),
        projection,
        prices,
        accent: String(record.accent ?? record.accent_color ?? "#9d6c3e"),
        imageUrl: String(record.image_url ?? record.imageUrl ?? "").trim() || undefined,
        isHot: record.is_hot === true,
        showInCatalog: record.show_in_catalog !== false,
        featured: record.featured === true,
        in_stock: record.in_stock === undefined ? true : record.in_stock === true || record.in_stock === "true" || record.in_stock === 1 || record.in_stock === "1"
    };
}
async function fetchCatalogProducts() {
    if (!supabase) return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$perfumes$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["perfumes"];
    try {
        const { data, error } = await supabase.from("products").select("*").order("name", {
            ascending: true
        });
        if (error) {
            console.warn(`Unable to load fragrances from Supabase. Falling back to local catalog. ${formatSupabaseError(error)}`);
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$perfumes$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["perfumes"];
        }
        if (!data || data.length === 0) {
            console.warn("Supabase products table is empty. Falling back to local catalog.");
            return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$perfumes$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["perfumes"];
        }
        const mapped = data.map((record)=>mapRecord(record)).filter((product)=>product !== null);
        return mapped.length > 0 ? mapped : __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$perfumes$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["perfumes"];
    } catch (error) {
        console.warn(`Unable to load fragrances from Supabase. Falling back to local catalog. ${formatSupabaseError(error)}`);
        return __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$perfumes$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["perfumes"];
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);})()

//# sourceMappingURL=src_0lsa1nqglopxj._.js.map