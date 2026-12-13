# Dasyl Design Studio

Bilingual studio portfolio by Dasyl Suman, an independent art director and multidisciplinary designer in Santa Cruz de la Sierra, Bolivia.

[English](https://dasyl-suman.statler.chatgpt.site/) · [Español](https://dasyl-suman.statler.chatgpt.site/es)

## Development

Use Node.js 22.13 or later. Install the locked dependencies, build the worker and initialize a fresh local D1 database.

```sh
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_premium_jack_power.sql
npm run dev
```

Run the migration once for a fresh database. The local server prints its address. Use `npm start` after a build to preview the compiled worker.

## Editing

- `app/projects.ts` contains project descriptions, palettes and image references in English and Spanish. The default language is English.
- `app/photographs.json` stores dimensions and file types for the artwork in `public/work`. Wide images use a second export with a `-960.webp` suffix.
- `app/Sculpture.tsx` and `app/glass.ts` animate the chrome artwork. `app/SoftwareGlass.ts` and `public/chrome-worker.js` render the mesh in a background worker on browsers without WebGL.
- `app/Poster.tsx` handles the finish selector. `app/Surfaces.ts` reuses the sculpture’s rotation and controls to animate a meadow, water or particles with `public/flower.mjs`. Drag the meadow right to grow the flowers and left to shrink them. Arrow keys adjust the size and Escape restores it. Tap the flower or reselect a swatch to replay its effect. Chrome ripples, the meadow blooms, water splashes and the particles spiral outward and reassemble. `app/Spray.ts` draws airborne petals and droplets independently of the mesh renderer. The build uses the same renderer for swatches and fallback images.
- `app/Monogram.tsx` draws the DDS signature and the fifth interactive option. Tap to change the palette and drag to separate the layers. The homepage accepts `?finish=dds`, `?finish=water`, `?finish=meadow`, `?finish=particles` or `?finish=chrome`.
- `app/Cinema.tsx` and `app/storyboards.ts` present each project in four scenes. Select a chapter, swipe, or use the arrows. Tap a picture to inspect the source artwork.
- `app/Duet.tsx` presents Amazu and Frutiva in pairs. The dedicated comparison at /work/amazu-frutiva and /es/work/amazu-frutiva pairs identities, color swatches, cups and bags. Open it from either project.
- `app/Studio.tsx` contains the profile, working process and photo strip. `app/Services.tsx` controls the service picker and artwork animation.
- `app/Seo.tsx` defines the site origin, canonical links and structured data. The image sitemap contains paired English and Spanish URLs for both homepages, ten projects, one paired study and three services.
- `app/directory.ts` pairs localized paths across languages. Edit `app/commissions.ts` for service details. The worker redirects retired guide URLs to the corresponding services.
- Development and production builds run `scripts/social.mjs` with the Sharp version in the lockfile. The generated 1200 × 630 JPEGs in `public/cards` are rebuildable and excluded from version control. Each case study uses its own artwork when shared.

## Motion and search checks

Run `node --import tsx --test scripts/check-scenes.ts scripts/check-spin.mjs scripts/check-materials.mjs` to check scene artwork and captions, gestures, inertia and material rendering.

To test the local server, copy `scripts/check-search.html` to `public/check-search.html` temporarily, open `/check-search.html` in your local preview and run the checks. Remove the temporary copy before deploying. The check inspects HTML before hydration, robots.txt, sitemap entries, canonical and language links, structured data, image responses, internal links, fragment targets and 404 responses. It expects 30 public URLs and six redirects. Update the count when adding translations or pages.

## Inquiries and hosting

The worker accepts project briefs at `POST /api/inquiries` and writes them to the D1 binding `DB`. It does not send email automatically. The email and WhatsApp links are separate direct contact options. Service choices, saved portfolio references, archive preferences and the selected flower material persist in the visitor’s tab. Saved project names are included along with links when a visitor submits a brief.

The hosted portfolio runs on ChatGPT Sites. This source copy excludes the production project identifier, submissions and local runtime data. A GitHub push does not update that deployment. Keep the database binding and migrations when deploying elsewhere and update the site origin if the domain changes.

The portfolio artwork belongs to its respective creators and clients. Font licenses are included in `public/type`.
