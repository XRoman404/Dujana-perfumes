Do NOT guess or keep old workarounds. First inspect the actual rendered components in the codebase for:
1. The Hero / Hot List spotlight section (currently showing "Extrait de parfum", circular rings, `<` `>` arrows, and the perfume bottle on stone).
2. The Regular Products section / catalog cards below it.
3. `src/app/globals.css` and `next.config.*` (check if images are unoptimized or if any global CSS / Tailwind utilities affect images or cards).

Remove ALL previous custom mask/frame hacks on product images that caused no visible change or created boxy/clipped frames, and implement the exact visual presentation shown in the reference screenshot:

1. **Hot List / Hero Spotlight (Reference Look):**
   - Render the perfume bottle + dark stone base centered inside the subtle circular accent ring (`Extrait de parfum` label at top-right of the ring, `<` and `>` buttons on left/right, down arrow at bottom, active fragrance title + subtitle at bottom-right).
   - Remove any rectangular card box, border, shadow box, or sharp clipping around the image container so the bottle and stone sit naturally on the dark background (`#0c0b09` / matching dark hero ground) with smooth edge blending (`mix-blend-lighten` / `mix-blend-screen` or soft radial fade directly on the image/layer so dark studio backgrounds disappear cleanly without hard box lines).
   - Ensure changing slides / active fragrance or uploading a new image in Admin updates this spotlight cleanly without any rectangular frame box around the photo.

2. **Regular Products Below (Clean Matching Look):**
   - Update the regular products grid/cards so product images also have NO harsh rectangular border or heavy box frame around the photo—clean dark blend (`mix-blend-lighten` / subtle vignette fade) with proper aspect ratio and spacing so they look cohesive with the Hot List above.

3. **Build & Verify:**
   - Edit the full files directly.
   - Run `npx next typegen`, `npm run lint`, and `npm run build` and fix any errors.
   - Clearly list every file you modified and exact reason why the previous approach didn't show up on screen.