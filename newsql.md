Fix the Supabase `permission denied for table orders | code=42501` error during checkout (`src/components/CartDrawer.tsx`):

1. **Inspect Database Schema & Checkout Queries:**
   - Read `src/components/CartDrawer.tsx`, `src/lib/supabase.ts`, and any SQL files in the repo (such as `supabase/schema.sql`).
   - Identify every table written to or read back during order submission (e.g., `orders`, `order_items`, sequences, etc.).

2. **Fix SQL Permissions & RLS Policies (`supabase/schema.sql`):**
   - Update or create `supabase/schema.sql` with the exact SQL statements needed to fix `code=42501` for anonymous storefront checkouts:
     - `GRANT USAGE ON SCHEMA public TO anon, authenticated;`
     - `GRANT INSERT, SELECT ON TABLE public.orders TO anon, authenticated;` (and `order_items` + any sequence privileges `GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;` if used).
     - Enable RLS on `orders` (and `order_items` if present) and create explicit policies allowing `anon` and `authenticated` roles to `INSERT` new orders (and `SELECT` only if `.select()` is chained after `.insert()`).
   - Also check `src/components/CartDrawer.tsx` and `src/lib/supabase.ts`: if `.insert(...)` unnecessarily chains `.select()` when not needed, or if it needs `.select()`, make sure the SQL policies and frontend query match cleanly so `code=42501` never occurs.

3. **Output Exact SQL to Run:**
   - Write full files directly instead of partial patches.
   - Run `npm run lint` and `npm run build` to verify zero errors.
   - At the end of your response, output the exact SQL block I need to copy-paste and run in my Supabase Dashboard SQL Editor.