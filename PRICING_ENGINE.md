# Deterministic Pricing Engine Specification

Location: `src/features/pricing/pricingEngine.ts`

## Formula
All calculations operate in **integer EUR cents** (`100` = €1.00) to avoid floating-point rounding drift.

$$\text{Total}_{\text{cents}} = \text{SettingBase}_{\text{cents}} + \text{Diamond}_{\text{cents}} + \text{MetalAdj}_{\text{cents}} + \text{Engraving}_{\text{cents}}$$

Where:
$$\text{Diamond}_{\text{raw}} = \text{Carat} \times \text{BandPricePerCarat}_{\text{cents}} \times M_{\text{shape}} \times M_{\text{colour}} \times M_{\text{clarity}} \times M_{\text{cut}}$$

$$\text{Diamond}_{\text{cents}} = \operatorname{round}\!\left(\frac{\text{Diamond}_{\text{raw}}}{500}\right) \times 500$$

Rounding diamond prices to the nearest €5 (`500` cents) preserves clean luxury price endings while keeping integer cent precision throughout.

## Cut-Grade Model Rule
- **Round Brilliant (`round`)**: `supportsLabCutGrade = true`. Displays Excellent / Very Good / Good cut grades and applies `cutMultipliers`.
- **Fancy Shapes (`oval`, `emerald`, `pear`, `princess`, `cushion`, `radiant`, `marquise`, `asscher`, `heart`)**: `supportsLabCutGrade = false`. Cut multiplier defaults to `1.0` and the UI explicitly explains that laboratories typically grade polish & symmetry rather than an overall cut grade for fancy shapes.

## Compatibility & Validation Rules
Validated before any item can enter the shopping bag:
- Setting, shape, and metal must exist and be `enabled` in the configurator catalog.
- Carat must fall within `[0.30, 5.00]`.
- Ring size must exist in the supported European size range (`46`–`62`).
- Engraving length must not exceed `engravingMaxLength` (default `24`).
- Configurable `compatibilityRules` (e.g., `bezel` + `heart` flagged incompatible; `three-stone` requires `>= 0.70 ct`).

## Production Security Note
In a production Shopify store, this exact TypeScript module must execute server-side (Shopify Function or signed Draft Order service) so client-tampered browser prices can never reach checkout.
