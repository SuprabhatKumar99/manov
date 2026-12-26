import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useStore } from '../../stores/useStore';
import { usePageMeta } from '../../utils/formatters';
import type { MetalOptionId, RingSettingId } from '../../types';

export const AdminPricingPage: React.FC = () => {
  const {
    language,
    catalog,
    pricingConfig,
    leadTimeConfig,
    updatePricingConfig,
    updateLeadTimeConfig,
  } = useStore();
  const [savedToast, setSavedToast] = useState(false);

  usePageMeta('Admin Pricing & Lead Times', 'Configure live pricing rules and production lead times.');

  const flashSaved = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const updateSettingPrice = (id: RingSettingId, eurValue: number) => {
    updatePricingConfig({
      settingBasePricesCents: {
        ...pricingConfig.settingBasePricesCents,
        [id]: Math.max(0, Math.round(eurValue * 100)),
      },
    });
    flashSaved();
  };

  const updateMetalAdj = (id: MetalOptionId, eurValue: number) => {
    updatePricingConfig({
      metalAdjustmentsCents: {
        ...pricingConfig.metalAdjustmentsCents,
        [id]: Math.max(0, Math.round(eurValue * 100)),
      },
    });
    flashSaved();
  };

  const updateBandPrice = (index: number, eurPerCarat: number) => {
    const nextBands = pricingConfig.caratBands.map((b, i) =>
      i === index ? { ...b, pricePerCaratCents: Math.max(10000, Math.round(eurPerCarat * 100)) } : b
    );
    updatePricingConfig({ caratBands: nextBands });
    flashSaved();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-3xl text-charcoal">
            {language === 'de' ? 'Preis- & Lieferzeit-Engine' : 'Pricing & Lead-Time Rules'}
          </h2>
          <p className="text-xs text-stone mt-1">
            {language === 'de'
              ? 'Alle Änderungen wirken sofort auf den Verlobungsring-Konfigurator (EUR Integer-Cents).'
              : 'Every change takes immediate effect in the storefront engagement ring configurator.'}
          </p>
        </div>
        {savedToast && (
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5">
            <Check className="w-3.5 h-3.5" />
            Live Updated
          </span>
        )}
      </div>

      {/* Base Setting Prices */}
      <section className="bg-white border border-champagne/60 p-6">
        <h3 className="font-serif text-2xl mb-4">Base Setting Prices (EUR)</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {catalog.settings.map((s) => (
            <div key={s.id}>
              <label className="label-luxury">{s.name[language]}</label>
              <input
                type="number"
                min={100}
                step={10}
                value={Math.round((pricingConfig.settingBasePricesCents[s.id] ?? 0) / 100)}
                onChange={(e) => updateSettingPrice(s.id, Number(e.target.value))}
                className="input-luxury py-2 text-xs"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Carat Pricing Bands */}
      <section className="bg-white border border-champagne/60 p-6">
        <h3 className="font-serif text-2xl mb-4">Diamond Carat Bands (EUR per Carat)</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
          {pricingConfig.caratBands.map((band, idx) => (
            <div key={idx}>
              <label className="label-luxury">
                {band.minCarat.toFixed(2)} – {band.maxCarat.toFixed(2)} ct
              </label>
              <input
                type="number"
                min={200}
                step={25}
                value={Math.round(band.pricePerCaratCents / 100)}
                onChange={(e) => updateBandPrice(idx, Number(e.target.value))}
                className="input-luxury py-2 text-xs"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Metal Adjustments & Engraving */}
      <section className="bg-white border border-champagne/60 p-6 space-y-6">
        <h3 className="font-serif text-2xl">Metal Adjustments & Personalisation (EUR)</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {catalog.metals.map((m) => (
            <div key={m.id}>
              <label className="label-luxury">{m.name[language]}</label>
              <input
                type="number"
                min={0}
                step={10}
                value={Math.round((pricingConfig.metalAdjustmentsCents[m.id] ?? 0) / 100)}
                onChange={(e) => updateMetalAdj(m.id, Number(e.target.value))}
                className="input-luxury py-2 text-xs"
              />
            </div>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-champagne/40 text-xs">
          <div>
            <label className="label-luxury">Engraving Charge (EUR)</label>
            <input
              type="number"
              min={0}
              step={5}
              value={Math.round(pricingConfig.engravingChargeCents / 100)}
              onChange={(e) => {
                updatePricingConfig({
                  engravingChargeCents: Math.max(0, Math.round(Number(e.target.value) * 100)),
                });
                flashSaved();
              }}
              className="input-luxury py-2 text-xs"
            />
          </div>
          <div>
            <label className="label-luxury">Engraving Character Limit</label>
            <input
              type="number"
              min={8}
              max={40}
              value={pricingConfig.engravingMaxLength}
              onChange={(e) => {
                updatePricingConfig({ engravingMaxLength: Math.max(8, Number(e.target.value)) });
                flashSaved();
              }}
              className="input-luxury py-2 text-xs"
            />
          </div>
        </div>
      </section>

      {/* Production Lead Times */}
      <section className="bg-white border border-champagne/60 p-6">
        <h3 className="font-serif text-2xl mb-4">Production Lead Times (Business Days)</h3>
        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="label-luxury">Made-to-Order Base Min Days</label>
            <input
              type="number"
              min={3}
              max={45}
              value={leadTimeConfig.madeToOrderBaseDays[0]}
              onChange={(e) => {
                const min = Math.max(3, Number(e.target.value));
                updateLeadTimeConfig({
                  madeToOrderBaseDays: [min, Math.max(min + 2, leadTimeConfig.madeToOrderBaseDays[1])],
                });
                flashSaved();
              }}
              className="input-luxury py-2 text-xs"
            />
          </div>
          <div>
            <label className="label-luxury">Made-to-Order Base Max Days</label>
            <input
              type="number"
              min={5}
              max={60}
              value={leadTimeConfig.madeToOrderBaseDays[1]}
              onChange={(e) => {
                const max = Math.max(leadTimeConfig.madeToOrderBaseDays[0], Number(e.target.value));
                updateLeadTimeConfig({
                  madeToOrderBaseDays: [leadTimeConfig.madeToOrderBaseDays[0], max],
                });
                flashSaved();
              }}
              className="input-luxury py-2 text-xs"
            />
          </div>
          <div>
            <label className="label-luxury">Engraving Extra Business Days</label>
            <input
              type="number"
              min={0}
              max={10}
              value={leadTimeConfig.engravingExtraDays}
              onChange={(e) => {
                updateLeadTimeConfig({ engravingExtraDays: Math.max(0, Number(e.target.value)) });
                flashSaved();
              }}
              className="input-luxury py-2 text-xs"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
