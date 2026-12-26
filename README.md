# MANOV — Premium Luxury Jewellery E-Commerce Prototype

> **Unofficial Concept Prototype**: This application is an independent demonstration concept built for client presentation. It is **not** an authorised or commissioned website of Juwelier Manov (Vienna). All prices, stock counts, orders, appointments and bespoke enquiries are simulated locally in the browser.

## Overview
A frontend-first React + TypeScript luxury jewellery e-commerce prototype designed for **MANOV (Vienna, Austria)**, uniting two distinct commercial models in one cohesive quiet-luxury storefront:
1. **Ready-to-Ship Jewellery** — 32 curated in-stock demonstration pieces across Engagement Rings, Earrings, Necklaces, Bracelets, and Tennis Jewellery with multi-facet filtering, quick-view modals, stock enforcement, and insured dispatch estimates.
2. **Made-to-Order Engagement Ring Configurator** — A 6-step interactive atelier supporting 8 ring settings, 10 diamond shapes, 4C configuration (0.30–5.00 ct, D–J colour, FL–SI2 clarity, shape-gated cut grading), 6 solid gold alloys (14K/18K Yellow, White, Rose), EU ring sizes, interior engraving, dynamic dual-angle SVG visualisation, and a deterministic integer EUR-cent pricing engine.

## Tech Stack
- **React 18** + **TypeScript (strict mode)** + **Vite 5**
- **Tailwind CSS 3** (custom quiet-luxury tokens: Ivory `#F8F5EF`, Champagne `#D8C7AC`, Muted Gold `#B49762`, Charcoal `#242321`, Secondary `#77716A`, Cormorant Garamond + Inter)
- **React Router 6** (`HashRouter` with lazy-loaded routes for zero-config static hosting)
- **Zustand 4** with `localStorage` persistence (`manov-luxury-prototype-v1`)
- **Lucide React** icons & custom geometric SVG ring visualiser
- **Vitest** for pricing & lead-time business logic unit tests

## Local Development
```bash
npm install
npm run dev
```

## Verification & Production Build
```bash
npm run test    # Run Vitest unit tests
npm run lint    # Run ESLint
npm run build   # Strict TypeScript check + Vite production bundle
npm run preview # Preview dist/ locally
```

## Deployment
- **Vercel / Netlify**: Connect the repository; `vercel.json` and `netlify.toml` are preconfigured. Recommended: enable password protection / private preview for client review.
- **GitHub Pages**: Uses `base: './'` and `HashRouter`, so static asset paths and deep links work without server rewrites. Note that standard GitHub Pages repositories are publicly accessible; prefer a private Vercel/Netlify preview link when sharing with a prospective client.
- **Search Engine Indexing**: `index.html` includes `<meta name="robots" content="noindex, nofollow" />` to keep this unofficial concept out of search indexes.

## Documentation Index
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Feature-based architecture, state model, and visualiser abstraction
- [FEATURE_MATRIX.md](./FEATURE_MATRIX.md) — Prototype vs. production Shopify capability matrix
- [SHOPIFY_MIGRATION_PLAN.md](./SHOPIFY_MIGRATION_PLAN.md) — Production Shopify Storefront, Admin API, Metaobjects, and server-authoritative pricing plan
- [PRICING_ENGINE.md](./PRICING_ENGINE.md) — Integer EUR-cent formula, compatibility rules, and rounding policy
- [DEMO_GUIDE.md](./DEMO_GUIDE.md) — Walkthrough script for presenting to a prospective client
- [TEST_REPORT.md](./TEST_REPORT.md) — Executed verification results (Vitest, ESLint, TypeScript, Vite build)
- [ASSET_LICENSES.md](./ASSET_LICENSES.md) — Provenance of generated imagery and typography
