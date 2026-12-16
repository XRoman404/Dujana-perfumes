# Phase 2: Connect ABU DUJANA PERFUME to Supabase Database & Real Orders

## Requirements
1. Use `@supabase/supabase-js` and create `src/lib/supabase.ts` initializing the Supabase client with `process.env.NEXT_PUBLIC_SUPABASE_URL` and `process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY` (safely handling missing env vars at build time).
2. Update catalog loading so `CatalogSection` fetches fragrances from the Supabase `products` table (falling back to local `src/data/perfumes.ts` only if the database returns empty/error), and shows an `Out of Stock` badge if `in_stock` is false.
3. Update `CartDrawer.tsx` checkout submission:
   - Validate customer fields (`customer_name`, `phone`, `city`, `address`).
   - Generate a unique `order_ref` (e.g., `ADP-2026-XXXX`).
   - Insert the order into the Supabase `orders` table (`order_ref`, `customer_name`, `phone`, `city`, `address`, `notes`, `items`, `subtotal_pkr`, `delivery_pkr`, `total_pkr`).
   - Show a loading state during insert; if insert fails, show a clear error message without clearing the cart.
   - Once saved, clear the cart, show the confirmation screen with `order_ref`, and open/provide the encoded WhatsApp order link (`https://wa.me/...`).
4. Write complete files directly (no partial line patches). Run `npm run lint` and `npm run build` to verify zero errors.