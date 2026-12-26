import React from 'react';
import { useStore } from '../../stores/useStore';
import { usePageMeta } from '../../utils/formatters';

export const AdminConfiguratorPage: React.FC = () => {
  const { language, catalog, pricingConfig, updateCatalog } = useStore();
  usePageMeta('Admin Configurator Rules', 'Manage engagement ring configurator options.');

  const toggleSetting = (id: string) => {
    updateCatalog({
      settings: catalog.settings.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
    });
  };

  const toggleShape = (id: string) => {
    updateCatalog({
      shapes: catalog.shapes.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
    });
  };

  const toggleMetal = (id: string) => {
    updateCatalog({
      metals: catalog.metals.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)),
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl text-charcoal">
          {language === 'de' ? 'Konfigurator-Optionen' : 'Configurator Management'}
        </h2>
        <p className="text-xs text-stone mt-1">
          {language === 'de'
            ? 'Aktivieren oder deaktivieren Sie Fassungen, Diamantformen und Metalle live.'
            : 'Enable or disable settings, diamond shapes and metals immediately in the storefront configurator.'}
        </p>
      </div>

      {/* Settings */}
      <section className="bg-white border border-champagne/60 p-6">
        <h3 className="font-serif text-2xl mb-4">Ring Settings</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {catalog.settings.map((s) => (
            <label
              key={s.id}
              className="flex items-center justify-between p-3 border border-champagne/60 cursor-pointer"
            >
              <span>{s.name[language]}</span>
              <input
                type="checkbox"
                checked={s.enabled}
                onChange={() => toggleSetting(s.id)}
                className="accent-charcoal"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Shapes */}
      <section className="bg-white border border-champagne/60 p-6">
        <h3 className="font-serif text-2xl mb-4">Diamond Shapes</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {catalog.shapes.map((s) => (
            <label
              key={s.id}
              className="flex items-center justify-between p-3 border border-champagne/60 cursor-pointer"
            >
              <div>
                <span className="block">{s.name[language]}</span>
                <span className="text-[10px] text-stone">
                  {s.supportsLabCutGrade ? 'Lab cut grade' : 'Fancy proportions'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={s.enabled}
                onChange={() => toggleShape(s.id)}
                className="accent-charcoal"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Metals */}
      <section className="bg-white border border-champagne/60 p-6">
        <h3 className="font-serif text-2xl mb-4">Metals & Purities</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {catalog.metals.map((m) => (
            <label
              key={m.id}
              className="flex items-center justify-between p-3 border border-champagne/60 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-charcoal/20"
                  style={{ backgroundColor: m.swatchHex }}
                />
                {m.name[language]}
              </span>
              <input
                type="checkbox"
                checked={m.enabled}
                onChange={() => toggleMetal(m.id)}
                className="accent-charcoal"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Active Compatibility Rules */}
      <section className="bg-white border border-champagne/60 p-6">
        <h3 className="font-serif text-2xl mb-3">Active Compatibility Rules</h3>
        <div className="space-y-2 text-xs">
          {pricingConfig.compatibilityRules.map((rule) => (
            <div key={rule.id} className="p-3 bg-ivory border border-champagne/50">
              <p className="font-medium text-charcoal">{rule.id}</p>
              <p className="text-stone mt-0.5">{rule.reason[language]}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
