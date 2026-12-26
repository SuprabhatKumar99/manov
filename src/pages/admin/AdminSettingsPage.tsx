import React, { useState } from 'react';
import { RotateCcw, Check } from 'lucide-react';
import { useStore } from '../../stores/useStore';
import { usePageMeta } from '../../utils/formatters';

export const AdminSettingsPage: React.FC = () => {
  const { siteSettings, updateSiteSettings, resetAllDemoData } = useStore();
  const [saved, setSaved] = useState(false);
  usePageMeta('Admin Settings', 'Edit demonstration announcement bar and boutique settings.');

  const handleReset = () => {
    resetAllDemoData();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-3xl text-charcoal">Storefront Settings (Demo)</h2>
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 px-3 py-1">
            <Check className="w-3.5 h-3.5" />
            Updated
          </span>
        )}
      </div>

      <div className="bg-white border border-champagne/60 p-6 space-y-5 text-xs">
        <div>
          <label className="label-luxury">Announcement Bar (English)</label>
          <input
            className="input-luxury text-xs"
            value={siteSettings.announcementEn}
            onChange={(e) => updateSiteSettings({ announcementEn: e.target.value })}
          />
        </div>
        <div>
          <label className="label-luxury">Announcement Bar (German)</label>
          <input
            className="input-luxury text-xs"
            value={siteSettings.announcementDe}
            onChange={(e) => updateSiteSettings({ announcementDe: e.target.value })}
          />
        </div>
        <div>
          <label className="label-luxury">Vienna Boutique Address</label>
          <input
            className="input-luxury text-xs"
            value={siteSettings.boutiqueAddress}
            onChange={(e) => updateSiteSettings({ boutiqueAddress: e.target.value })}
          />
        </div>
      </div>

      <div className="bg-white border border-champagne/60 p-6 space-y-3">
        <h3 className="font-serif text-xl text-charcoal">Reset Demonstration Environment</h3>
        <p className="text-xs text-stone leading-relaxed">
          Restore all 32 seeded products, default pricing rules, sample orders, appointments and
          clear local cart/wishlist modifications.
        </p>
        <button type="button" onClick={handleReset} className="btn-secondary gap-2">
          <RotateCcw className="w-4 h-4" />
          Reset All Demo Data
        </button>
      </div>
    </div>
  );
};
