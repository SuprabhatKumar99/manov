import { describe, expect, it } from 'vitest';
import {
  calculateRingPrice,
  formatEurCents,
  validateConfiguration,
} from '../features/pricing/pricingEngine';
import {
  DEFAULT_RING_CONFIGURATION,
  INITIAL_CONFIGURATOR_CATALOG,
  INITIAL_PRICING_CONFIG,
} from '../data/seedData';
import type { RingConfiguration } from '../types';

describe('MANOV Deterministic Pricing Engine', () => {
  it('computes deterministic integer EUR cent totals for the default configuration', () => {
    const res1 = calculateRingPrice(
      DEFAULT_RING_CONFIGURATION,
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    const res2 = calculateRingPrice(
      DEFAULT_RING_CONFIGURATION,
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    expect(res1.valid).toBe(true);
    expect(res1.totalPriceCents).toBe(res2.totalPriceCents);
    expect(Number.isInteger(res1.totalPriceCents)).toBe(true);
    expect(res1.totalPriceCents).toBe(
      res1.settingPriceCents +
        res1.diamondPriceCents +
        res1.metalAdjustmentCents +
        res1.engravingChargeCents
    );
  });

  it('increases price monotonically with carat weight across bands', () => {
    const small = calculateRingPrice(
      { ...DEFAULT_RING_CONFIGURATION, carat: 0.3 },
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    const medium = calculateRingPrice(
      { ...DEFAULT_RING_CONFIGURATION, carat: 1.5 },
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    const large = calculateRingPrice(
      { ...DEFAULT_RING_CONFIGURATION, carat: 5.0 },
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    expect(small.valid).toBe(true);
    expect(large.valid).toBe(true);
    expect(small.diamondPriceCents).toBeLessThan(medium.diamondPriceCents);
    expect(medium.diamondPriceCents).toBeLessThan(large.diamondPriceCents);
  });

  it('applies 18K vs 14K metal adjustments accurately', () => {
    const gold14 = calculateRingPrice(
      { ...DEFAULT_RING_CONFIGURATION, metalId: '14k-yellow-gold' },
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    const gold18 = calculateRingPrice(
      { ...DEFAULT_RING_CONFIGURATION, metalId: '18k-yellow-gold' },
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    expect(gold18.totalPriceCents - gold14.totalPriceCents).toBe(
      INITIAL_PRICING_CONFIG.metalAdjustmentsCents['18k-yellow-gold'] -
        INITIAL_PRICING_CONFIG.metalAdjustmentsCents['14k-yellow-gold']
    );
  });

  it('adds engraving fee only when non-empty text is provided and enforces max length', () => {
    const plain = calculateRingPrice(
      { ...DEFAULT_RING_CONFIGURATION, engraving: '   ' },
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    const engraved = calculateRingPrice(
      { ...DEFAULT_RING_CONFIGURATION, engraving: 'A & M · 2026' },
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    expect(plain.engravingChargeCents).toBe(0);
    expect(engraved.engravingChargeCents).toBe(INITIAL_PRICING_CONFIG.engravingChargeCents);
    expect(engraved.totalPriceCents - plain.totalPriceCents).toBe(
      INITIAL_PRICING_CONFIG.engravingChargeCents
    );

    const tooLong = calculateRingPrice(
      { ...DEFAULT_RING_CONFIGURATION, engraving: 'A'.repeat(40) },
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    expect(tooLong.valid).toBe(false);
    expect(tooLong.errors).toContain('ENGRAVING_TOO_LONG');
  });

  it('applies lab cut multiplier only to Round Brilliant and labels fancy shapes distinctly', () => {
    const roundEx = calculateRingPrice(
      { ...DEFAULT_RING_CONFIGURATION, shapeId: 'round', cut: 'excellent' },
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    const roundGood = calculateRingPrice(
      { ...DEFAULT_RING_CONFIGURATION, shapeId: 'round', cut: 'good' },
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    expect(roundEx.cutApplied).toBe(true);
    expect(roundEx.cutGradingLabel).toBe('lab-cut-grade');
    expect(roundEx.diamondPriceCents).toBeGreaterThan(roundGood.diamondPriceCents);

    const oval = calculateRingPrice(
      { ...DEFAULT_RING_CONFIGURATION, shapeId: 'oval', cut: null },
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    expect(oval.cutApplied).toBe(false);
    expect(oval.cutGradingLabel).toBe('general-cut-quality');
  });

  it('detects incompatible configurations and invalid boundary values', () => {
    const bezelHeart: RingConfiguration = {
      ...DEFAULT_RING_CONFIGURATION,
      settingId: 'bezel',
      shapeId: 'heart',
    };
    const errsBezelHeart = validateConfiguration(
      bezelHeart,
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    expect(errsBezelHeart).toContain('INCOMPATIBLE:bezel-heart-incompatible');

    const smallThreeStone: RingConfiguration = {
      ...DEFAULT_RING_CONFIGURATION,
      settingId: 'three-stone',
      carat: 0.5,
    };
    const errsThreeStone = validateConfiguration(
      smallThreeStone,
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    expect(errsThreeStone).toContain('MIN_CARAT:three-stone-min-carat');

    const outOfRange = validateConfiguration(
      { ...DEFAULT_RING_CONFIGURATION, carat: 6.5, ringSizeEu: 99 },
      INITIAL_PRICING_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG
    );
    expect(outOfRange).toContain('INVALID_CARAT_RANGE');
    expect(outOfRange).toContain('INVALID_RING_SIZE');
  });

  it('formats EUR cents cleanly for EN and DE locales', () => {
    const enStr = formatEurCents(289000, 'en');
    const deStr = formatEurCents(289000, 'de');
    expect(enStr).toContain('€');
    expect(enStr).toContain('2,890');
    expect(deStr).toContain('€');
    expect(deStr).toContain('2.890');
  });
});
