# Project: ABU DUJANA PERFUME — Luxury E-Commerce Web Application (Phase 1: Frontend)

## 1. Overview & Tech Stack
Build a modern, luxury, mobile-first e-commerce web application storefront for **ABU DUJANA PERFUME** (based in Karachi, Pakistan, currency in `PKR`).
- **Framework:** Next.js (App Router) with TypeScript (`strict: true`)
- **Styling:** Tailwind CSS + `lucide-react` icons
- **Architecture Goal:** Keep all product data cleanly typed and modular in `src/data/perfumes.ts` and `src/types/perfume.ts` so Phase 2 can seamlessly swap the data source to Supabase without rewriting UI components.

## 2. Visual Identity & Theme
- **Aesthetic:** Dark Luxury Perfumery — refined, high-contrast, modern editorial feel.
- **Color Palette:**
  - Primary Background: `#0B0B0D` (Obsidian Black)
  - Elevated Surface / Cards: `#141418` with subtle `#26262E` borders
  - Primary Accent: `#D4AF37` (Warm Metallic Gold) and `#E5C76B` hover
  - Primary Text: `#F5F3EE` (Warm Ivory)
  - Muted Text: `#9E9A90`
- **Typography:**
  - Headings / Brand Logo: Elegant serif (`Playfair Display` or `Cormorant Garamond` via `next/font/google`)
  - Body / UI / Prices: Clean sans-serif (`Plus Jakarta Sans` or `Inter` via `next/font/google`)
- **Imagery:** Use clean, styled luxury bottle placeholder cards/gradients and valid SVG/CSS bottle artwork or local fallback placeholders so there are zero broken external image links (`404`).

## 3. Folder Structure
Organize the codebase cleanly:
- `src/types/perfume.ts` — Product, SizeOption (`50ml`, `100ml`, `12ml Attar`), FragranceNote, CartItem, and OrderForm interfaces
- `src/data/perfumes.ts` — 8 realistic, rich sample fragrances for **ABU DUJANA PERFUME** (mix of Woody, Oud, Oriental, Fresh/Citrus, Floral; Men, Women, Unisex) with Top, Middle, and Base notes, lasting hours, projection level, and PKR pricing per size
- `src/context/CartContext.tsx` — Client-side cart state synced safely with `localStorage` (add, remove, update quantity, clear cart, total PKR calculation)
- `src/components/Navbar.tsx` — Sticky glassmorphism header with **ABU DUJANA PERFUME** logo, navigation links (`Collection`, `Notes Guide`, `Why Us`, `Contact`), and Cart button with live item count badge
- `src/components/Hero.tsx` — Full-width luxury hero section highlighting signature scents, Karachi craft & long-lasting oil concentration, and primary CTA buttons (`Explore Collection`, `Best Sellers`)
- `src/components/CatalogSection.tsx` — Interactive product grid with:
  - Search bar (by perfume name or note)
  - Filter tabs/pills for **Category** (`All`, `Men`, `Women`, `Unisex`, `Attar`)
  - Filter pills for **Fragrance Family** (`All`, `Oud`, `Woody`, `Oriental`, `Fresh`, `Floral`)
  - Size toggle directly on card or detail modal + `"Add to Cart"` & `"View Notes"` actions
- `src/components/PerfumeDetailModal.tsx` — Clean modal/drawer displaying full fragrance pyramid (**Top Notes**, **Heart/Middle Notes**, **Base Notes**), longevity/projection bars, size selector (`50ml` / `100ml` / `12ml Attar`), price in PKR, and `"Add to Cart"` button
- `src/components/CartDrawer.tsx` — Slide-over cart & checkout drawer with:
  - Cart items list, size label, quantity `+/-` controls, remove button, subtotal & delivery info (e.g., Free delivery above PKR 4,000, else PKR 250)
  - **Cash on Delivery (COD) + WhatsApp Order Form:** Customer Name, Phone Number (`03XX-XXXXXXX`), City (default `Karachi`), Full Delivery Address, and optional Order Notes
  - Form validation (required fields, valid phone format)
  - On submit: generates a cleanly formatted order summary message and opens `https://wa.me/923000000000?text=...` (using an environment variable `NEXT_PUBLIC_WHATSAPP_NUMBER` with fallback) AND displays an in-app Order Confirmation summary state with a unique reference ID (e.g., `ADP-2026-XXXX`).
- `src/components/BrandStorySection.tsx` — 3–4 trust pillars (High Oil Concentration, 10–14 Hr Lasting, Cash on Delivery Across Pakistan, Easy Exchange)
- `src/components/Footer.tsx` — Brand summary, quick links, Karachi store/contact info, and copyright for **ABU DUJANA PERFUME**

## 4. Quality, Security & Verification Requirements
- Ensure full mobile responsiveness (`375px` up to desktop `1440px`) with zero horizontal overflow.
- Sanitize/encode all user input with `encodeURIComponent` when constructing WhatsApp URLs.
- Do not hardcode secrets; read `NEXT_PUBLIC_WHATSAPP_NUMBER` from `.env.local` (create `.env.example` documenting it).
- Run `npm run lint` and `npm run build` and fix all TypeScript or ESLint issues before finishing.