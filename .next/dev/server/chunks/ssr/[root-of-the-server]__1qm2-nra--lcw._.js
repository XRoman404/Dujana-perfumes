module.exports=["[project]/src/context/CartContext.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "CartProvider",
    ()=>CartProvider,
    "useCart",
    ()=>useCart
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$perfumes$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/data/perfumes.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
const CartContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(null);
const STORAGE_KEY = "abu-dujana-cart";
const sizes = [
    "50ml",
    "100ml",
    "12ml Attar"
];
const emptyCart = [];
let cartItems = emptyCart;
let cartInitialized = false;
const cartListeners = new Set();
function isCartItem(value) {
    if (!value || typeof value !== "object") return false;
    const item = value;
    return typeof item.perfumeId === "string" && __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$perfumes$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["perfumes"].some((perfume)=>perfume.id === item.perfumeId) && typeof item.size === "string" && sizes.includes(item.size) && typeof item.quantity === "number" && Number.isInteger(item.quantity) && item.quantity > 0;
}
function getCartSnapshot() {
    if ("TURBOPACK compile-time truthy", 1) return emptyCart;
    //TURBOPACK unreachable
    ;
}
function getServerCartSnapshot() {
    return emptyCart;
}
function subscribeToCart(listener) {
    cartListeners.add(listener);
    const handleStorage = (event)=>{
        if (event.key !== STORAGE_KEY && event.key !== null) return;
        try {
            const parsed = event.newValue ? JSON.parse(event.newValue) : [];
            if (Array.isArray(parsed) && parsed.every(isCartItem)) {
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
    const items = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useSyncExternalStore"])(subscribeToCart, getCartSnapshot, getServerCartSnapshot);
    const [isCartOpen, setIsCartOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const addItem = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((perfumeId, size)=>{
        updateCartItems((current)=>{
            const match = current.find((item)=>item.perfumeId === perfumeId && item.size === size);
            if (match) {
                return current.map((item)=>item === match ? {
                        ...item,
                        quantity: item.quantity + 1
                    } : item);
            }
            return [
                ...current,
                {
                    perfumeId,
                    size,
                    quantity: 1
                }
            ];
        });
    }, []);
    const removeItem = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((perfumeId, size)=>{
        updateCartItems((current)=>current.filter((item)=>item.perfumeId !== perfumeId || item.size !== size));
    }, []);
    const updateQuantity = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((perfumeId, size, quantity)=>{
        if (quantity < 1) {
            removeItem(perfumeId, size);
            return;
        }
        updateCartItems((current)=>current.map((item)=>item.perfumeId === perfumeId && item.size === size ? {
                    ...item,
                    quantity
                } : item));
    }, [
        removeItem
    ]);
    const clearCart = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>updateCartItems(()=>[]), []);
    const itemCount = items.reduce((total, item)=>total + item.quantity, 0);
    const subtotal = items.reduce((total, item)=>{
        const perfume = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$perfumes$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["perfumes"].find((entry)=>entry.id === item.perfumeId);
        return total + (perfume ? perfume.prices[item.size] * item.quantity : 0);
    }, 0);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>({
            items,
            itemCount,
            subtotal,
            isCartOpen,
            addItem,
            removeItem,
            updateQuantity,
            clearCart,
            openCart: ()=>setIsCartOpen(true),
            closeCart: ()=>setIsCartOpen(false)
        }), [
        items,
        itemCount,
        subtotal,
        isCartOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(CartContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/src/context/CartContext.tsx",
        lineNumber: 189,
        columnNumber: 10
    }, this);
}
function useCart() {
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(CartContext);
    if (!context) {
        throw new Error("useCart must be used within a CartProvider.");
    }
    return context;
}
}),"[project]/src/data/perfumes.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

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
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/dynamic-access-async-storage.external.js [external] (next/dist/server/app-render/dynamic-access-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/dynamic-access-async-storage.external.js", () => require("next/dist/server/app-render/dynamic-access-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__1qm2-nra--lcw._.js.map