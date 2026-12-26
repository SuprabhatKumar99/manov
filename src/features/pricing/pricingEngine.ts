import type {
  ConfiguratorCatalog,
  DiamondCut,
  Language,
  PriceBreakdown,
  PricingConfig,
  RingConfiguration,
} from '../../types';

/**
 * MANOV Deterministic Pricing Engine
 * ----------------------------------
 * All monetary amounts are computed and returned in integer EUR cents
 * to eliminate IEEE-754 floating-point currency rounding errors.
 *
 * Production Note:
 * In a live Shopify deployment, this module's rules must be mirrored and
 * independently validated server-side (e.g. via Shopify Functions / Cart
 * Transform API + signed draft order or bespoke pricing microservice)
 * before checkout capture.
 */

export function roundToNearestCents(value: number): number {
  return Math.round(value);
}

export function formatEurCents(cents: number, lang: Language = 'en'): string {
  const safeCents = Number.isFinite(cents) ? cents : 0;
  const euros = safeCents / 100;
  const locale = lang === 'de' ? 'de-AT' : 'en-IE';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: euros % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(euros);
}

export function validateConfiguration(
  config: RingConfiguration,
  pricing: PricingConfig,
  catalog: ConfiguratorCatalog
): string[] {
  const errors: string[] = [];

  const setting = catalog.settings.find((s) => s.id === config.settingId);
  if (!setting || !setting.enabled) {
    errors.push('INVALID_SETTING');
  }

  const shape = catalog.shapes.find((s) => s.id === config.shapeId);
  if (!shape || !shape.enabled) {
    errors.push('INVALID_SHAPE');
  }

  const metal = catalog.metals.find((m) => m.id === config.metalId);
  if (!metal || !metal.enabled) {
    errors.push('INVALID_METAL');
  }

  if (
    !Number.isFinite(config.carat) ||
    config.carat < catalog.minCarat - 0.0001 ||
    config.carat > catalog.maxCarat + 0.0001
  ) {
    errors.push('INVALID_CARAT_RANGE');
  }

  if (!catalog.colours.includes(config.colour)) {
    errors.push('INVALID_COLOUR');
  }

  if (!catalog.clarities.includes(config.clarity)) {
    errors.push('INVALID_CLARITY');
  }

  if (shape?.supportsLabCutGrade) {
    if (!config.cut || !catalog.cuts.includes(config.cut)) {
      errors.push('INVALID_CUT');
    }
  }

  if (!catalog.ringSizesEu.includes(config.ringSizeEu)) {
    errors.push('INVALID_RING_SIZE');
  }

  if (config.engraving.length > pricing.engravingMaxLength) {
    errors.push('ENGRAVING_TOO_LONG');
  }

  // Evaluate configurable compatibility rules
  for (const rule of pricing.compatibilityRules) {
    const settingMatches = !rule.settingId || rule.settingId === config.settingId;
    const shapeMatches = !rule.shapeId || rule.shapeId === config.shapeId;

    if (settingMatches && shapeMatches) {
      if (rule.incompatible) {
        errors.push(`INCOMPATIBLE:${rule.id}`);
      }
      if (rule.minCarat !== undefined && config.carat < rule.minCarat) {
        errors.push(`MIN_CARAT:${rule.id}`);
      }
      if (rule.maxCarat !== undefined && config.carat > rule.maxCarat) {
        errors.push(`MAX_CARAT:${rule.id}`);
      }
    }
  }

  return errors;
}

export function calculateDiamondPriceCents(
  config: Pick<RingConfiguration, 'shapeId' | 'carat' | 'colour' | 'clarity' | 'cut'>,
  pricing: PricingConfig,
  supportsLabCutGrade: boolean
): number {
  const clampedCarat = Math.max(0.3, Math.min(5.0, Number(config.carat.toFixed(2))));

  const matchingBand =
    pricing.caratBands.find(
      (band) => clampedCarat >= band.minCarat && clampedCarat <= band.maxCarat + 0.0001
    ) ?? pricing.caratBands[pricing.caratBands.length - 1];

  const basePerCarat = matchingBand ? matchingBand.pricePerCaratCents : 120000;
  const shapeMult = pricing.shapeMultipliers[config.shapeId] ?? 1.0;
  const colourMult = pricing.colourMultipliers[config.colour] ?? 1.0;
  const clarityMult = pricing.clarityMultipliers[config.clarity] ?? 1.0;

  let cutMult = 1.0;
  if (supportsLabCutGrade && config.cut) {
    cutMult = pricing.cutMultipliers[config.cut as DiamondCut] ?? 1.0;
  }

  const rawCents = clampedCarat * basePerCarat * shapeMult * colourMult * clarityMult * cutMult;
  // Round to nearest €5 (500 cents) for clean luxury boutique pricing
  return roundToNearestCents(Math.round(rawCents / 500) * 500);
}

export function calculateRingPrice(
  config: RingConfiguration,
  pricing: PricingConfig,
  catalog: ConfiguratorCatalog
): PriceBreakdown {
  const errors = validateConfiguration(config, pricing, catalog);
  const shape = catalog.shapes.find((s) => s.id === config.shapeId);
  const supportsLabCutGrade = Boolean(shape?.supportsLabCutGrade);

  const settingPriceCents = pricing.settingBasePricesCents[config.settingId] ?? 0;
  const diamondPriceCents = calculateDiamondPriceCents(config, pricing, supportsLabCutGrade);
  const metalAdjustmentCents = pricing.metalAdjustmentsCents[config.metalId] ?? 0;
  const hasEngraving = config.engraving.trim().length > 0;
  const engravingChargeCents = hasEngraving ? pricing.engravingChargeCents : 0;

  const totalPriceCents = Math.max(
    0,
    settingPriceCents + diamondPriceCents + metalAdjustmentCents + engravingChargeCents
  );

  return {
    valid: errors.length === 0,
    errors,
    settingPriceCents,
    diamondPriceCents,
    metalAdjustmentCents,
    engravingChargeCents,
    totalPriceCents,
    cutApplied: supportsLabCutGrade && Boolean(config.cut),
    cutGradingLabel: supportsLabCutGrade ? 'lab-cut-grade' : 'general-cut-quality',
  };
}
