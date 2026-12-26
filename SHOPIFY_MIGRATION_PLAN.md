# Shopify Production Migration Plan

This document outlines the recommended architectural path to transition the MANOV concept prototype into a production Shopify e-commerce platform.

## 1. Native Shopify Product & Inventory Management
- **Ready-to-Ship Jewellery**: Migrate the 32+ demonstration SKUs into native Shopify Products with Variants (metal colour, purity, ring size) and multi-location inventory tracking (e.g. *Kohlmarkt Vienna Boutique* vs. *Online Vault*).
- **Collections**: Map `/collections/*` to Shopify Automated Collections using product tags and metafields (`custom.diamond_shape`, `custom.gold_purity`, `custom.carat_weight`).

## 2. Theme vs. Headless Storefront
- **Recommended for €3,000–€5,000 Budget**: Build a custom **Shopify Online Store 2.0 Liquid theme** (for native checkout, SEO, Markets, and low hosting overhead) and mount the React + TypeScript Engagement Ring Configurator as an isolated, Vite-built Web Component / App Block inside the `/pages/design-your-ring` template.
- **Alternative (Headless)**: Deploy this React codebase via Shopify Hydrogen / Oxygen using the Storefront GraphQL API if full SPA transitions across the entire site are prioritised.

## 3. Metafields & Metaobjects for Configurator Rules
Store merchant-editable configurator data inside **Shopify Metaobjects** so MANOV staff can edit settings, carat bands, multipliers, compatibility rules, and lead times directly inside Shopify Admin:
- `ring_setting` (handle, title EN/DE, base_price_cents, complexity, image, enabled)
- `diamond_pricing_band` (min_carat, max_carat, price_per_carat_cents)
- `configurator_compatibility_rule` (setting_ref, shape_code, min_carat, incompatible, reason)

## 4. Server-Authoritative Pricing & Checkout Compatibility
Client-side pricing in the browser is **display-only** and must never be trusted for payment capture.
- **Option A (Shopify Plus / Cart Transform Function)**: Pass the ring configuration as line-item attributes (`_setting`, `_shape`, `_carat`, `_colour`, `_clarity`, `_cut`, `_metal`, `_size`, `_engraving`) on a base "Custom Engagement Ring" product and recompute the authoritative EUR price inside a **Shopify Cart Transform Function** or **Discount/Line-Item Update Function**. *(Note: Certain Cart Transform price-override operations require Shopify Plus; validate against the client's chosen Shopify plan.)*
- **Option B (Standard / Advanced Shopify Plans)**: Call a lightweight signed backend endpoint (Cloudflare Worker / Node API) that runs the exact TypeScript `pricingEngine.ts`, validates compatibility, and creates a **Shopify Draft Order** (or ephemeral single-use custom variant / checkout invoice URL) via the GraphQL Admin API.

## 5. Order Configuration Metadata
Attach the immutable configuration snapshot to the Shopify Order Line Item `customAttributes` (e.g., `Setting: Hidden Halo`, `Diamond: 1.80 ct Oval E VVS2`, `Engraving: Immer Dein`) so it appears automatically in Shopify Admin, order confirmation emails, packing slips, and workshop production tickets.

## 6. Secure Bespoke Image Uploads
Replace local `FileReader` data URLs with direct pre-signed uploads to private object storage (Cloudflare R2 or AWS S3) with server-side MIME/magic-byte validation, antivirus scanning, and expiring signed URLs linked to a Shopify Metaobject or CRM ticket.

## 7. Vienna Boutique Appointments
Integrate a production scheduling engine (e.g., **Sesami**, **Cal.com**, or **Calendly** embedded via API) synced with Kohlmarkt staff calendars in `Europe/Vienna`, automated email/SMS reminders, and cancellation/reschedule links.

## 8. Translation & Localisation
Use **Shopify Markets** (Austria & Germany primary, EUR currency, VAT-inclusive pricing under Austrian/German consumer law) paired with **Shopify Translate & Adapt** for all product descriptions, metaobjects, and transactional emails.

## 9. Production Authentication & Permissions
The prototype's `/admin` routes are intentionally open for demonstration and **do not constitute production authentication**. In production, remove client-side admin routes and manage operations inside native **Shopify Admin** with role-based staff accounts, 2FA, and (if a custom configurator admin UI is needed) an OAuth-authenticated Embedded Shopify App using App Bridge session tokens.

## 10. Estimated Third-Party Recurring Costs (Indicative)
- **Shopify Plan**: Basic / Grow / Advanced (~€36–€384/month; Shopify Plus starts significantly higher if Cart Transform price overrides are required).
- **Appointment App** (if third-party): ~€15–€49/month.
- **Serverless Pricing/Upload Worker** (Cloudflare Workers + R2): ~€0–€10/month at boutique traffic volumes.
- **Optional 3D Jewellery Viewer** (e.g., iJewel3D / Sketchfab / custom glTF): Varies by vendor licensing.
