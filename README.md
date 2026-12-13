# Dasyl Suman

Bilingual portfolio for Dasyl Suman, an independent art director and multidisciplinary designer in Santa Cruz de la Sierra, Bolivia.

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
- `app/Studio.tsx` contains the profile, working process and photo strip. `app/Services.tsx` controls the service picker and artwork animation.
- `app/Seo.tsx` defines the site origin, canonical links and structured data. The sitemap includes the two homepages and all project translations.

## Inquiries and hosting

The worker accepts project briefs at `POST /api/inquiries` and writes them to the D1 binding `DB`. It does not send email automatically. The email and WhatsApp links are separate direct contact options. Service choices, saved portfolio references and archive preferences persist in the visitor’s tab. Saved project names are included along with links when a visitor submits a brief.

The hosted portfolio runs on ChatGPT Sites. This source copy excludes the production project identifier, submissions and local runtime data. A GitHub push does not update that deployment. Keep the database binding and migrations when deploying elsewhere and update the site origin if the domain changes.

The portfolio artwork belongs to its respective creators and clients. Font licenses are included in `public/type`.
