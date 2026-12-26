import { describe, expect, it } from 'vitest';
import {
  estimateMadeToOrderLeadTime,
  estimateReadyToShipLeadTime,
} from '../features/pricing/leadTimeEngine';
import {
  DEFAULT_RING_CONFIGURATION,
  INITIAL_CONFIGURATOR_CATALOG,
  INITIAL_LEAD_TIME_CONFIG,
} from '../data/seedData';

describe('MANOV Lead-Time Estimation Engine', () => {
  const refDate = new Date('2026-12-28T10:00:00Z');

  it('returns faster dispatch windows for in-stock ready-to-ship pieces than low-stock pieces', () => {
    const inStock = estimateReadyToShipLeadTime('in-stock', INITIAL_LEAD_TIME_CONFIG, refDate);
    const lowStock = estimateReadyToShipLeadTime('low-stock', INITIAL_LEAD_TIME_CONFIG, refDate);

    expect(inStock.type).toBe('ready-to-ship');
    expect(inStock.minBusinessDays).toBe(2);
    expect(lowStock.minBusinessDays).toBeGreaterThanOrEqual(inStock.minBusinessDays);
  });

  it('adds extra business days for intricate settings, 18K purity, and engraving', () => {
    const base = estimateMadeToOrderLeadTime(
      {
        ...DEFAULT_RING_CONFIGURATION,
        settingId: 'solitaire',
        metalId: '14k-yellow-gold',
        engraving: '',
      },
      INITIAL_LEAD_TIME_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG,
      refDate
    );

    const intricate = estimateMadeToOrderLeadTime(
      {
        ...DEFAULT_RING_CONFIGURATION,
        settingId: 'three-stone',
        metalId: '18k-yellow-gold',
        engraving: 'Forever',
      },
      INITIAL_LEAD_TIME_CONFIG,
      INITIAL_CONFIGURATOR_CATALOG,
      refDate
    );

    expect(intricate.minBusinessDays - base.minBusinessDays).toBe(
      INITIAL_LEAD_TIME_CONFIG.complexityExtraDays.intricate +
        INITIAL_LEAD_TIME_CONFIG.metalExtraDays['18K'] +
        INITIAL_LEAD_TIME_CONFIG.engravingExtraDays
    );
  });
});
