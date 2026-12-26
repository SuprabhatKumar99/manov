# Architecture Overview

## Folder Structure
```text
src/
  components/
    jewellery/       # ProductCard, QuickViewModal
    layout/          # LuxuryHeader, LuxuryFooter, StorefrontLayout, PresentationMode
  data/
    seedData.ts      # 32 products, default pricing/lead-time matrices, sample orders/appointments
  features/
    pricing/
      pricingEngine.ts    # Pure, deterministic integer EUR-cent pricing & compatibility validation
      leadTimeEngine.ts   # Configurable business-day dispatch & production range estimator
    visualisation/
      RingVisualisation.tsx # Reusable Top-Down & Profile SVG ring preview engine
  i18n/
    translations.ts  # Structured EN / DE translation dictionaries
  pages/
    HomePage.tsx
    CataloguePage.tsx
    ProductDetailPage.tsx
    ConfiguratorPage.tsx
    BespokePage.tsx
    AppointmentsPage.tsx
    AboutPage.tsx
    ContactPage.tsx
    WishlistPage.tsx
    CartPage.tsx
    CheckoutPage.tsx
    OrderConfirmationPage.tsx
    admin/           # AdminLayout + 9 merchant portal views
  stores/
    useStore.ts      # Zustand persistent store with schema-safe actions & demo reset
  tests/
    pricingEngine.test.ts
    leadTimeEngine.test.ts
  types/
    index.ts         # Discriminated unions (CartItem) and strict domain types
  utils/
    formatters.ts    # SEO metadata hook, Vienna date formatting, metal swatch helpers
```

## Key Architectural Decisions
1. **Separation of Business Logic from UI**: `pricingEngine.ts` and `leadTimeEngine.ts` have zero React dependencies. They accept pure typed configuration objects and return deterministic integer EUR-cent results, making them directly portable to Node/Edge serverless functions or Shopify Functions.
2. **Discriminated Cart Union**: `CartItem` is a strict union of `ReadyToShipCartItem` and `MadeToOrderCartItem`. Custom rings store an immutable snapshot of their `RingConfiguration`, `PriceBreakdown`, and `LeadTimeEstimate` at the moment they are added to the bag.
3. **Pluggable Visualisation Layer**: `RingVisualisation` accepts a clean semantic contract (`settingId`, `shapeId`, `metalId`, `carat`, `engraving`, `viewMode`). In production, the internal SVG stage can be swapped for pre-rendered multi-angle photography layers or a WebGL/glTF viewer (e.g., Three.js / IJewel3D) without changing the configurator state or pricing engine.
4. **Live Admin-to-Storefront Reactivity**: Both Storefront and Admin read and mutate the same Zustand store backed by `localStorage`, so editing a product price, toggling a diamond shape, or adjusting a carat pricing band immediately reflects on `/design-your-ring` and `/collections`.
5. **Lazy-Loaded Route Splitting**: Every page chunk is loaded via `React.lazy` + `Suspense`, keeping the initial storefront bundle fast for mobile visitors arriving from Instagram.
