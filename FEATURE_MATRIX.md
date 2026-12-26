# Feature Matrix — Prototype vs. Production Shopify

| Capability | Completed in Prototype | Production Requirement (Shopify Migration) |
| :--- | :--- | :--- |
| Quiet-Luxury Storefront & Responsive Design (360px–1920px) | Complete (React + Tailwind, 26 routes) | Port to Shopify Online Store 2.0 theme or Hydrogen storefront |
| Bilingual Localisation (EN / DE, EUR formatting) | Complete (structured dictionaries, persistent) | Shopify Markets + Translate & Adapt / Storefront API `@inContext` |
| Ready-to-Ship Catalogue (32 demo pieces, multi-facet filters) | Complete (local Zustand store) | Native Shopify Products, Variants, Collections & Search & Discovery |
| Product Detail Page (gallery, zoom, lightbox, stock guard) | Complete | Real-time Shopify Inventory Levels across Vienna vault locations |
| 6-Step Engagement Ring Configurator | Complete (8 settings, 10 shapes, 4Cs, 6 metals, EU sizes, engraving) | Connected to live diamond inventory feeds (e.g. Nivoda / RapNet) & Metaobjects |
| Dynamic Product Visualisation | Complete (Illustrative Top + Profile SVG engine) | Layered studio photography or licensed 3D WebGL/glTF assets |
| Deterministic Pricing Engine (Integer EUR Cents) | Complete + Vitest suite | Mirrored server-side via Shopify Functions / Cart Transform API |
| Production Lead-Time Estimator | Complete + Vitest suite | Synced with workshop ERP / atelier capacity calendar |
| Shopping Bag & Wishlist (RTS + immutable MTO snapshots) | Complete (localStorage) | Shopify Cart API with line-item properties + Customer metafields |
| Multi-Step Checkout (AT/DE address validation) | Simulated demonstration only (no real card collection) | Native Shopify Checkout (Stripe/Shopify Payments, Klarna, EPS, SEPA) |
| Bespoke Requests with Reference Image Uploads | Complete (local browser FileReader, validated) | Authenticated signed upload to S3/Cloudflare R2 + CRM/Shopify webhook |
| Vienna Boutique Appointment Booking (`Europe/Vienna`) | Complete (local duplicate prevention) | Integrated calendar backend (Cal.com / Calendly / Sesami + staff sync) |
| Merchant Administration Dashboard (9 modules) | Complete (client-side demo, no production auth) | Native Shopify Admin + Custom Embedded Shopify App (OAuth/JWT) |
