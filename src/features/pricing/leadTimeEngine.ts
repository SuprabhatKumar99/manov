import type {
  AvailabilityStatus,
  ConfiguratorCatalog,
  Language,
  LeadTimeConfig,
  LeadTimeEstimate,
  RingConfiguration,
} from '../../types';

function addBusinessDays(start: Date, businessDays: number): Date {
  const result = new Date(start.getTime());
  let added = 0;
  while (added < businessDays) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) {
      added += 1;
    }
  }
  return result;
}

export function estimateReadyToShipLeadTime(
  availability: AvailabilityStatus,
  config: LeadTimeConfig,
  referenceDate: Date = new Date()
): LeadTimeEstimate {
  const [minDays, maxDays] =
    availability === 'low-stock'
      ? config.readyToShipLowStockDays
      : config.readyToShipInStockDays;

  const start = addBusinessDays(referenceDate, minDays);
  const end = addBusinessDays(referenceDate, maxDays);

  return {
    minBusinessDays: minDays,
    maxBusinessDays: maxDays,
    estimatedStartDateIso: start.toISOString().slice(0, 10),
    estimatedEndDateIso: end.toISOString().slice(0, 10),
    type: 'ready-to-ship',
  };
}

export function estimateMadeToOrderLeadTime(
  ringConfig: RingConfiguration,
  leadConfig: LeadTimeConfig,
  catalog: ConfiguratorCatalog,
  referenceDate: Date = new Date()
): LeadTimeEstimate {
  const setting = catalog.settings.find((s) => s.id === ringConfig.settingId);
  const metal = catalog.metals.find((m) => m.id === ringConfig.metalId);

  const complexityExtra = setting ? leadConfig.complexityExtraDays[setting.complexity] : 0;
  const metalExtra = metal ? leadConfig.metalExtraDays[metal.purity] : 0;
  const engravingExtra = ringConfig.engraving.trim().length > 0 ? leadConfig.engravingExtraDays : 0;

  const minDays =
    leadConfig.madeToOrderBaseDays[0] + complexityExtra + metalExtra + engravingExtra;
  const maxDays =
    leadConfig.madeToOrderBaseDays[1] + complexityExtra + metalExtra + engravingExtra;

  const start = addBusinessDays(referenceDate, minDays);
  const end = addBusinessDays(referenceDate, maxDays);

  return {
    minBusinessDays: minDays,
    maxBusinessDays: maxDays,
    estimatedStartDateIso: start.toISOString().slice(0, 10),
    estimatedEndDateIso: end.toISOString().slice(0, 10),
    type: 'made-to-order',
  };
}

export function formatLeadTimeRange(estimate: LeadTimeEstimate, lang: Language): string {
  const locale = lang === 'de' ? 'de-AT' : 'en-GB';
  const fmt = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
  const startStr = fmt.format(new Date(`${estimate.estimatedStartDateIso}T12:00:00Z`));
  const endStr = fmt.format(new Date(`${estimate.estimatedEndDateIso}T12:00:00Z`));
  return `${startStr} – ${endStr}`;
}
