Inspect and fix the two Supabase issues in this project without breaking the existing UI or fallback behavior:

1. **Supabase Configuration & Env Check (`Online checkout is unavailable because Supabase is not configured`):**
   - Inspect `src/lib/supabase.ts` and the checkout/cart files to see how `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are validated.
   - Ensure the validation supports standard Supabase URLs and both legacy JWT anon keys (`eyJ...`) and newer publishable keys (`sb_publishable_...`), without false negatives.
   - Verify `.env.example` documents all required Supabase and WhatsApp environment variables cleanly (do not overwrite or leak `.env.local` values).

2. **Fix `Unable to load fragrances from Supabase` (`src/lib/supabase.ts`):**
   - Inspect `fetchCatalogProducts` and all Supabase table/column queries in `src/lib/supabase.ts`.
   - Fix error logging so real Supabase error details (`error.message`, `error.code`, `error.details`) are properly formatted instead of logging `{}` as a Next.js console error, and downgrade expected fallback cases to `console.warn` so Next.js dev overlay is not triggered when falling back to `fallbackPerfumes`.
   - Check if a SQL schema/migration file exists in the repo; if not, generate a clean `supabase/schema.sql` file containing the exact tables, columns, RLS policies (public read for catalog, insert for orders), and seed data for the 8 fragrances so I can run it directly in Supabase SQL Editor.

3. **Verification:**
   - Write full files directly instead of partial patches.
   - Run `npm run lint` and `npm run build` and fix any TypeScript or ESLint errors before finishing.