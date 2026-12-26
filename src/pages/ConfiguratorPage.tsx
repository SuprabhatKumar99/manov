import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  RotateCcw,
  Ruler,
  Share2,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useStore } from '../stores/useStore';
import { translations } from '../i18n/translations';
import { RingVisualisation } from '../features/visualisation/RingVisualisation';
import { calculateRingPrice, formatEurCents } from '../features/pricing/pricingEngine';
import {
  estimateMadeToOrderLeadTime,
  formatLeadTimeRange,
} from '../features/pricing/leadTimeEngine';
import { usePageMeta } from '../utils/formatters';
import type {
  DiamondClarity,
  DiamondColour,
  DiamondCut,
  DiamondShapeId,
  MetalOptionId,
  RingSettingId,
} from '../types';

function ShapeMiniIcon({ shapeId }: { shapeId: DiamondShapeId }) {
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8 mx-auto" aria-hidden="true">
      {shapeId === 'round' && (
        <circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" strokeWidth="1.2" />
      )}
      {shapeId === 'oval' && (
        <ellipse cx="20" cy="20" rx="10" ry="14" fill="none" stroke="currentColor" strokeWidth="1.2" />
      )}
      {shapeId === 'emerald' && (
        <polygon
          points="13,6 27,6 31,10 31,30 27,34 13,34 9,30 9,10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      )}
      {shapeId === 'asscher' && (
        <polygon
          points="13,8 27,8 32,13 32,27 27,32 13,32 8,27 8,13"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      )}
      {shapeId === 'princess' && (
        <rect x="9" y="9" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.2" />
      )}
      {shapeId === 'cushion' && (
        <rect
          x="9"
          y="8"
          width="22"
          height="24"
          rx="6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      )}
      {shapeId === 'radiant' && (
        <polygon
          points="13,7 27,7 30,10 30,30 27,33 13,33 10,30 10,10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      )}
      {shapeId === 'pear' && (
        <path
          d="M20 5 C26 13 30 19 30 24 C30 30 25.5 34 20 34 C14.5 34 10 30 10 24 C10 19 14 13 20 5 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      )}
      {shapeId === 'marquise' && (
        <path
          d="M20 4 C27 11 29 16 29 20 C29 24 27 29 20 36 C13 29 11 24 11 20 C11 16 13 11 20 4 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      )}
      {shapeId === 'heart' && (
        <path
          d="M20 33 C12 27 8 21 8 15 C8 10 12 7 16 7 C18.5 7 20 9 20 11 C20 9 21.5 7 24 7 C28 7 32 10 32 15 C32 21 28 27 20 33 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      )}
    </svg>
  );
}

const TOOLTIPS = {
  en: {
    carat: 'Carat measures a diamond’s weight (1.00 ct = 0.20 grams). Visual size also depends on shape and cut proportions.',
    colour: 'Graded from D (colourless) to J (faint warmth). D–F are colourless; G–H offer exceptional value with near-colourless brilliance.',
    clarity: 'Evaluates natural internal inclusions under 10× magnification. VS1–VS2 and above are typically eye-clean.',
    cut: 'Measures proportion, symmetry and light return. For Round Brilliants, Excellent cut maximises fire and scintillation.',
  },
  de: {
    carat: 'Karat bezeichnet das Gewicht eines Diamanten (1,00 ct = 0,20 g). Die optische Größe hängt zudem von Form und Schliffproportion ab.',
    colour: 'Bewertet von D (hochfeines Weiß+) bis J (leicht getönt). D–F gelten als farblos; G–H bieten ein hervorragendes Preis-Leistungs-Verhältnis.',
    clarity: 'Bewertet innere Einschlüsse bei 10-facher Vergrößerung. Ab VS1–VS2 sind Steine in der Regel augenrein.',
    cut: 'Bestimmt Proportion, Symmetrie und Lichtrückgabe. Bei runden Brillanten maximiert „Excellent“ Feuer und Brillanz.',
  },
};

export const ConfiguratorPage: React.FC = () => {
  const {
    language,
    catalog,
    pricingConfig,
    leadTimeConfig,
    ringDraft,
    editingCartItemId,
    updateRingDraft,
    resetRingDraft,
    saveCurrentDesign,
    addConfiguredRingToCart,
  } = useStore();
  const t = translations[language].configurator;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'top' | 'profile'>('top');
  const [activeTooltip, setActiveTooltip] = useState<keyof typeof TOOLTIPS.en | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [bagError, setBagError] = useState<string | null>(null);

  usePageMeta(t.title, 'Design your bespoke lab-grown diamond engagement ring at MANOV Vienna.');

  // Parse shareable URL parameters on mount if present
  useEffect(() => {
    const setting = searchParams.get('setting') as RingSettingId | null;
    const shape = searchParams.get('shape') as DiamondShapeId | null;
    const carat = searchParams.get('carat');
    const colour = searchParams.get('colour') as DiamondColour | null;
    const clarity = searchParams.get('clarity') as DiamondClarity | null;
    const metal = searchParams.get('metal') as MetalOptionId | null;
    const size = searchParams.get('size');

    if (setting || shape || carat || metal) {
      updateRingDraft({
        ...(setting && catalog.settings.some((s) => s.id === setting) ? { settingId: setting } : {}),
        ...(shape && catalog.shapes.some((s) => s.id === shape) ? { shapeId: shape } : {}),
        ...(carat && !Number.isNaN(Number(carat))
          ? { carat: Math.max(catalog.minCarat, Math.min(catalog.maxCarat, Number(carat))) }
          : {}),
        ...(colour && catalog.colours.includes(colour) ? { colour } : {}),
        ...(clarity && catalog.clarities.includes(clarity) ? { clarity } : {}),
        ...(metal && catalog.metals.some((m) => m.id === metal) ? { metalId: metal } : {}),
        ...(size && catalog.ringSizesEu.includes(Number(size)) ? { ringSizeEu: Number(size) } : {}),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const breakdown = useMemo(
    () => calculateRingPrice(ringDraft, pricingConfig, catalog),
    [ringDraft, pricingConfig, catalog]
  );

  const leadEstimate = useMemo(
    () => estimateMadeToOrderLeadTime(ringDraft, leadTimeConfig, catalog),
    [ringDraft, leadTimeConfig, catalog]
  );

  const selectedSetting = catalog.settings.find((s) => s.id === ringDraft.settingId);
  const selectedShape = catalog.shapes.find((s) => s.id === ringDraft.shapeId);
  const selectedMetal = catalog.metals.find((m) => m.id === ringDraft.metalId);

  const steps = [
    { num: 1, label: t.stepSetting },
    { num: 2, label: t.stepShape },
    { num: 3, label: t.stepDiamond },
    { num: 4, label: t.stepMetal },
    { num: 5, label: t.stepPersonalise },
    { num: 6, label: t.stepReview },
  ];

  const errorMessages = breakdown.errors.map((code) => {
    if (code.startsWith('INCOMPATIBLE:') || code.startsWith('MIN_CARAT:') || code.startsWith('MAX_CARAT:')) {
      const ruleId = code.split(':')[1];
      const rule = pricingConfig.compatibilityRules.find((r) => r.id === ruleId);
      if (rule) return rule.reason[language];
    }
    return code;
  });

  const handleShare = () => {
    const params = new URLSearchParams({
      setting: ringDraft.settingId,
      shape: ringDraft.shapeId,
      carat: ringDraft.carat.toFixed(2),
      colour: ringDraft.colour,
      clarity: ringDraft.clarity,
      metal: ringDraft.metalId,
      size: String(ringDraft.ringSizeEu),
    });
    const shareUrl = `${window.location.origin}${window.location.pathname}#/design-your-ring?${params.toString()}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2500);
  };

  const handleSaveDesign = () => {
    saveCurrentDesign();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const handleAddToBag = () => {
    const res = addConfiguredRingToCart();
    if (res.ok) {
      setBagError(null);
      navigate('/cart');
    } else {
      setBagError(errorMessages[0] ?? t.compatibilityWarning);
    }
  };

  return (
    <div className="pb-28 lg:pb-16">
      {/* Top Header & Step Progress */}
      <div className="bg-white border-b border-champagne/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[10px] uppercase tracking-editorial text-gold mb-1">
                {t.eyebrow}
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-light text-charcoal">
                {t.title}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleSaveDesign}
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-editorial text-stone hover:text-charcoal"
              >
                <Bookmark className="w-3.5 h-3.5" />
                {savedToast ? (language === 'de' ? 'Gespeichert' : 'Saved') : t.saveDesign}
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-editorial text-stone hover:text-charcoal"
              >
                <Share2 className="w-3.5 h-3.5" />
                {shareCopied ? t.shareCopied : t.shareDesign}
              </button>
              <button
                type="button"
                onClick={() => setResetConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-editorial text-stone hover:text-charcoal"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.resetDesign}
              </button>
            </div>
          </div>

          {/* Stepper */}
          <nav aria-label="Configuration steps" className="grid grid-cols-6 gap-2">
            {steps.map((s) => {
              const isCurrent = step === s.num;
              const isCompleted = step > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setStep(s.num)}
                  className={`text-left pt-2.5 border-t-2 transition-colors ${
                    isCurrent
                      ? 'border-charcoal text-charcoal'
                      : isCompleted
                        ? 'border-gold text-charcoal'
                        : 'border-champagne/60 text-stone hover:text-charcoal'
                  }`}
                >
                  <span className="block text-[10px] uppercase tracking-editorial">
                    0{s.num}
                  </span>
                  <span className="hidden sm:block text-xs mt-0.5 truncate">{s.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-12">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Preview & Price Summary */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-5">
            <RingVisualisation
              settingId={ringDraft.settingId}
              shapeId={ringDraft.shapeId}
              metalId={ringDraft.metalId}
              carat={ringDraft.carat}
              engraving={ringDraft.engraving}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              lang={language}
            />

            {/* Compatibility Alert */}
            {!breakdown.valid && (
              <div className="bg-amber-50 border border-amber-300 p-4 flex items-start gap-3 text-xs text-amber-900">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium mb-1">{t.compatibilityWarning}</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {errorMessages.map((msg, idx) => (
                      <li key={idx}>{msg}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Desktop Live Price Summary Card */}
            <div className="hidden lg:block bg-white border border-champagne/50 p-6">
              <div className="flex items-baseline justify-between pb-4 border-b border-champagne/40">
                <div>
                  <p className="text-[10px] uppercase tracking-editorial text-stone">
                    {t.estimatedTotal}
                  </p>
                  <p className="font-serif text-3xl text-charcoal mt-0.5">
                    {formatEurCents(breakdown.totalPriceCents, language)}
                  </p>
                </div>
                <div className="text-right text-xs text-stone">
                  <p className="text-[10px] uppercase tracking-editorial">{t.productionTime}</p>
                  <p className="text-charcoal mt-0.5">
                    {formatLeadTimeRange(leadEstimate, language)}
                  </p>
                </div>
              </div>

              <div className="pt-4 grid grid-cols-2 gap-y-2 text-xs text-stone">
                <span>{t.settingPrice}</span>
                <span className="text-right text-charcoal">
                  {formatEurCents(breakdown.settingPriceCents, language)}
                </span>
                <span>{t.diamondPrice}</span>
                <span className="text-right text-charcoal">
                  {formatEurCents(breakdown.diamondPriceCents, language)}
                </span>
                <span>{t.metalAdjustment}</span>
                <span className="text-right text-charcoal">
                  {breakdown.metalAdjustmentCents === 0
                    ? language === 'de'
                      ? 'Inklusive'
                      : 'Included'
                    : `+${formatEurCents(breakdown.metalAdjustmentCents, language)}`}
                </span>
                {breakdown.engravingChargeCents > 0 && (
                  <>
                    <span>{t.engravingFee}</span>
                    <span className="text-right text-charcoal">
                      +{formatEurCents(breakdown.engravingChargeCents, language)}
                    </span>
                  </>
                )}
              </div>
              <p className="text-[10px] text-stone/80 mt-4 pt-3 border-t border-champagne/30">
                {t.pricingDisclaimer}
              </p>
            </div>
          </div>

          {/* Right Step Controls */}
          <div className="lg:col-span-6 bg-white border border-champagne/50 p-6 sm:p-8">
            {/* STEP 1: SETTING */}
            {step === 1 && (
              <div>
                <h2 className="font-serif text-3xl font-light text-charcoal mb-2">
                  01 · {t.stepSetting}
                </h2>
                <p className="text-xs text-stone mb-6">
                  {language === 'de'
                    ? 'Wählen Sie die architektonische Fassung für Ihren Verlobungsring.'
                    : 'Choose the architectural silhouette for your engagement ring.'}
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  {catalog.settings
                    .filter((s) => s.enabled)
                    .map((setting) => {
                      const active = ringDraft.settingId === setting.id;
                      const basePrice = pricingConfig.settingBasePricesCents[setting.id] ?? 0;
                      return (
                        <button
                          key={setting.id}
                          type="button"
                          onClick={() => updateRingDraft({ settingId: setting.id })}
                          className={`text-left border transition-all p-3.5 flex gap-3.5 items-start ${
                            active
                              ? 'border-charcoal bg-ivory/70 ring-1 ring-charcoal'
                              : 'border-champagne/60 hover:border-charcoal/60 bg-white'
                          }`}
                        >
                          <img
                            src={setting.image}
                            alt={setting.name[language]}
                            className="w-16 h-16 object-cover bg-[#F4F0E8] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-serif text-lg text-charcoal leading-tight">
                              {setting.name[language]}
                            </p>
                            <p className="text-[11px] text-gold mt-0.5">
                              {language === 'de' ? 'ab ' : 'from '}
                              {formatEurCents(basePrice, language)}
                            </p>
                            <p className="text-[11px] text-stone mt-1 line-clamp-2">
                              {setting.description[language]}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

            {/* STEP 2: DIAMOND SHAPE */}
            {step === 2 && (
              <div>
                <h2 className="font-serif text-3xl font-light text-charcoal mb-2">
                  02 · {t.stepShape}
                </h2>
                <p className="text-xs text-stone mb-6">
                  {language === 'de'
                    ? 'Jede Diamantform verleiht dem Ring eine eigene Lichtbrechung und Präsenz.'
                    : 'Each diamond shape brings a distinct silhouette, facet pattern and presence.'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                  {catalog.shapes
                    .filter((s) => s.enabled)
                    .map((shape) => {
                      const active = ringDraft.shapeId === shape.id;
                      return (
                        <button
                          key={shape.id}
                          type="button"
                          onClick={() => updateRingDraft({ shapeId: shape.id })}
                          className={`p-4 border text-center transition-all ${
                            active
                              ? 'border-charcoal bg-ivory ring-1 ring-charcoal text-charcoal'
                              : 'border-champagne/60 hover:border-charcoal/60 text-stone hover:text-charcoal'
                          }`}
                        >
                          <ShapeMiniIcon shapeId={shape.id} />
                          <p className="font-serif text-base mt-2 text-charcoal">
                            {shape.name[language]}
                          </p>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

            {/* STEP 3: DIAMOND 4CS */}
            {step === 3 && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-serif text-3xl font-light text-charcoal mb-2">
                    03 · {t.stepDiamond}
                  </h2>
                  <p className="text-xs text-stone">
                    {language === 'de'
                      ? 'Konfigurieren Sie Karatgewicht, Farbe, Reinheit und Schliff Ihres Lab-Grown Diamanten.'
                      : 'Fine-tune carat weight, colour, clarity and cut proportions of your lab-grown diamond.'}
                  </p>
                </div>

                {/* Carat */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveTooltip(activeTooltip === 'carat' ? null : 'carat')
                      }
                      className="label-luxury mb-0 inline-flex items-center gap-1.5 hover:text-charcoal"
                    >
                      {t.caratLabel}
                      <HelpCircle className="w-3.5 h-3.5 text-gold" />
                    </button>
                    <span className="font-serif text-2xl text-charcoal">
                      {ringDraft.carat.toFixed(2)} ct
                    </span>
                  </div>
                  {activeTooltip === 'carat' && (
                    <p className="text-xs text-stone bg-ivory p-3 border border-champagne/60 mb-3">
                      {TOOLTIPS[language].carat}
                    </p>
                  )}
                  <input
                    type="range"
                    min={catalog.minCarat}
                    max={catalog.maxCarat}
                    step={catalog.caratStep}
                    value={ringDraft.carat}
                    onChange={(e) => updateRingDraft({ carat: Number(e.target.value) })}
                    className="w-full accent-charcoal"
                    aria-label={t.caratLabel}
                  />
                  <div className="flex flex-wrap gap-2 mt-3">
                    {[0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0].map((ct) => (
                      <button
                        key={ct}
                        type="button"
                        onClick={() => updateRingDraft({ carat: ct })}
                        className={`px-2.5 py-1 text-xs border ${
                          Math.abs(ringDraft.carat - ct) < 0.01
                            ? 'border-charcoal bg-charcoal text-ivory'
                            : 'border-champagne text-stone hover:border-charcoal'
                        }`}
                      >
                        {ct.toFixed(2)} ct
                      </button>
                    ))}
                  </div>
                </div>

                {/* Colour */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTooltip(activeTooltip === 'colour' ? null : 'colour')
                    }
                    className="label-luxury inline-flex items-center gap-1.5 hover:text-charcoal"
                  >
                    {t.colourLabel}
                    <HelpCircle className="w-3.5 h-3.5 text-gold" />
                  </button>
                  {activeTooltip === 'colour' && (
                    <p className="text-xs text-stone bg-ivory p-3 border border-champagne/60 mb-3">
                      {TOOLTIPS[language].colour}
                    </p>
                  )}
                  <div className="grid grid-cols-7 gap-2">
                    {catalog.colours.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateRingDraft({ colour: c })}
                        className={`py-2.5 text-xs border transition-colors ${
                          ringDraft.colour === c
                            ? 'border-charcoal bg-charcoal text-ivory font-medium'
                            : 'border-champagne text-charcoal hover:border-charcoal'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clarity */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTooltip(activeTooltip === 'clarity' ? null : 'clarity')
                    }
                    className="label-luxury inline-flex items-center gap-1.5 hover:text-charcoal"
                  >
                    {t.clarityLabel}
                    <HelpCircle className="w-3.5 h-3.5 text-gold" />
                  </button>
                  {activeTooltip === 'clarity' && (
                    <p className="text-xs text-stone bg-ivory p-3 border border-champagne/60 mb-3">
                      {TOOLTIPS[language].clarity}
                    </p>
                  )}
                  <div className="grid grid-cols-4 gap-2">
                    {catalog.clarities.map((cl) => (
                      <button
                        key={cl}
                        type="button"
                        onClick={() => updateRingDraft({ clarity: cl })}
                        className={`py-2.5 text-xs border transition-colors ${
                          ringDraft.clarity === cl
                            ? 'border-charcoal bg-charcoal text-ivory font-medium'
                            : 'border-champagne text-charcoal hover:border-charcoal'
                        }`}
                      >
                        {cl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cut (Conditional on Shape's Grading Model) */}
                <div>
                  <button
                    type="button"
                    onClick={() => setActiveTooltip(activeTooltip === 'cut' ? null : 'cut')}
                    className="label-luxury inline-flex items-center gap-1.5 hover:text-charcoal"
                  >
                    {t.cutLabel}
                    <HelpCircle className="w-3.5 h-3.5 text-gold" />
                  </button>
                  {activeTooltip === 'cut' && (
                    <p className="text-xs text-stone bg-ivory p-3 border border-champagne/60 mb-3">
                      {TOOLTIPS[language].cut}
                    </p>
                  )}
                  {selectedShape?.supportsLabCutGrade ? (
                    <>
                      <div className="grid grid-cols-3 gap-2">
                        {catalog.cuts.map((cut) => (
                          <button
                            key={cut}
                            type="button"
                            onClick={() => updateRingDraft({ cut: cut as DiamondCut })}
                            className={`py-2.5 text-xs border capitalize transition-colors ${
                              ringDraft.cut === cut
                                ? 'border-charcoal bg-charcoal text-ivory font-medium'
                                : 'border-champagne text-charcoal hover:border-charcoal'
                            }`}
                          >
                            {cut.replace('-', ' ')}
                          </button>
                        ))}
                      </div>
                      <p className="text-[11px] text-stone mt-2">{t.cutLabNote}</p>
                    </>
                  ) : (
                    <div className="bg-ivory border border-champagne/60 p-4 text-xs text-stone leading-relaxed">
                      <strong className="text-charcoal font-medium block mb-1">
                        {language === 'de'
                          ? 'Allgemeine Schliffqualität (Fancy-Schliff)'
                          : 'General Cut-Quality Curation (Fancy Shape)'}
                      </strong>
                      {t.cutFancyNote}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 4: METAL */}
            {step === 4 && (
              <div>
                <h2 className="font-serif text-3xl font-light text-charcoal mb-2">
                  04 · {t.stepMetal}
                </h2>
                <p className="text-xs text-stone mb-6">
                  {language === 'de'
                    ? 'Wählen Sie zwischen 14K (585) und 18K (750) massivem Gold.'
                    : 'Choose between solid 14K (585) and 18K (750) fine gold alloys.'}
                </p>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  {catalog.metals
                    .filter((m) => m.enabled)
                    .map((metal) => {
                      const active = ringDraft.metalId === metal.id;
                      const delta = pricingConfig.metalAdjustmentsCents[metal.id] ?? 0;
                      return (
                        <button
                          key={metal.id}
                          type="button"
                          onClick={() => updateRingDraft({ metalId: metal.id })}
                          className={`p-4 border flex items-center gap-4 text-left transition-all ${
                            active
                              ? 'border-charcoal bg-ivory ring-1 ring-charcoal'
                              : 'border-champagne/60 hover:border-charcoal/60'
                          }`}
                        >
                          <span
                            className="w-10 h-10 rounded-full border border-charcoal/20 shrink-0"
                            style={{
                              background: `linear-gradient(135deg, ${metal.swatchHex} 0%, ${metal.secondaryHex} 100%)`,
                            }}
                          />
                          <div>
                            <p className="font-serif text-lg text-charcoal">
                              {metal.name[language]}
                            </p>
                            <p className="text-xs text-stone">
                              {delta === 0
                                ? language === 'de'
                                  ? 'Im Grundpreis enthalten'
                                  : 'Included in base price'
                                : `+${formatEurCents(delta, language)}`}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

            {/* STEP 5: PERSONALISATION */}
            {step === 5 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-3xl font-light text-charcoal mb-2">
                    05 · {t.stepPersonalise}
                  </h2>
                  <p className="text-xs text-stone">
                    {language === 'de'
                      ? 'Wählen Sie Ihre europäische Ringgröße und eine persönliche Innengravur.'
                      : 'Select your European ring size and optional interior engraving.'}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="label-luxury mb-0">{t.ringSizeLabel}</label>
                    <button
                      type="button"
                      onClick={() => setSizeGuideOpen(true)}
                      className="inline-flex items-center gap-1 text-xs text-gold hover:text-charcoal"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      {translations[language].product.sizeGuide}
                    </button>
                  </div>
                  <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
                    {catalog.ringSizesEu.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => updateRingDraft({ ringSizeEu: sz })}
                        className={`py-2 text-xs border transition-colors ${
                          ringDraft.ringSizeEu === sz
                            ? 'border-charcoal bg-charcoal text-ivory font-medium'
                            : 'border-champagne text-charcoal hover:border-charcoal'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="cfg-engraving" className="label-luxury mb-0">
                      {t.engravingLabel} (+{formatEurCents(pricingConfig.engravingChargeCents, language)})
                    </label>
                    <span className="text-[10px] text-stone">
                      {ringDraft.engraving.length}/{pricingConfig.engravingMaxLength}
                    </span>
                  </div>
                  <input
                    id="cfg-engraving"
                    type="text"
                    maxLength={pricingConfig.engravingMaxLength}
                    value={ringDraft.engraving}
                    onChange={(e) => {
                      updateRingDraft({ engraving: e.target.value });
                      if (e.target.value.trim()) setViewMode('profile');
                    }}
                    placeholder={language === 'de' ? 'z. B. Für Immer · 2026' : 'e.g. Forever Yours · 2026'}
                    className="input-luxury"
                  />
                  {ringDraft.engraving.trim() && (
                    <div className="mt-3 p-4 bg-ivory border border-champagne/60 text-center">
                      <p className="text-[10px] uppercase tracking-editorial text-stone mb-1">
                        {language === 'de' ? 'Gravur-Vorschau' : 'Engraving Preview'}
                      </p>
                      <p className="font-serif italic text-xl text-charcoal tracking-wide">
                        “{ringDraft.engraving.trim()}”
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="cfg-gift" className="label-luxury">
                    {t.giftMessageLabel}
                  </label>
                  <textarea
                    id="cfg-gift"
                    rows={3}
                    maxLength={200}
                    value={ringDraft.giftMessage}
                    onChange={(e) => updateRingDraft({ giftMessage: e.target.value })}
                    placeholder={
                      language === 'de'
                        ? 'Persönliche Nachricht auf handgeschöpfter MANOV-Karte...'
                        : 'Personal message handwritten on our cotton-linen presentation card...'
                    }
                    className="input-luxury"
                  />
                </div>
              </div>
            )}

            {/* STEP 6: REVIEW */}
            {step === 6 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-3xl font-light text-charcoal mb-2">
                    06 · {t.stepReview}
                  </h2>
                  <p className="text-xs text-stone">
                    {language === 'de'
                      ? 'Prüfen Sie Ihre Konfiguration. Jeder Schritt kann direkt angepasst werden.'
                      : 'Review your bespoke ring specification. Click any row to refine.'}
                  </p>
                </div>

                <div className="divide-y divide-champagne/40 border-y border-champagne/50 text-xs">
                  {[
                    { label: t.stepSetting, value: selectedSetting?.name[language] ?? '', goto: 1 },
                    { label: t.stepShape, value: selectedShape?.name[language] ?? '', goto: 2 },
                    {
                      label: t.stepDiamond,
                      value: `${ringDraft.carat.toFixed(2)} ct · ${ringDraft.colour} · ${ringDraft.clarity}${
                        selectedShape?.supportsLabCutGrade && ringDraft.cut
                          ? ` · ${ringDraft.cut.replace('-', ' ')}`
                          : ''
                      }`,
                      goto: 3,
                    },
                    { label: t.stepMetal, value: selectedMetal?.name[language] ?? '', goto: 4 },
                    {
                      label: t.ringSizeLabel,
                      value: `EU ${ringDraft.ringSizeEu}`,
                      goto: 5,
                    },
                    {
                      label: t.engravingLabel,
                      value: ringDraft.engraving.trim() || (language === 'de' ? 'Keine' : 'None'),
                      goto: 5,
                    },
                  ].map((row) => (
                    <div key={row.label} className="py-3 flex items-center justify-between gap-4">
                      <span className="text-stone">{row.label}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-charcoal font-medium capitalize">{row.value}</span>
                        <button
                          type="button"
                          onClick={() => setStep(row.goto)}
                          className="text-[10px] uppercase tracking-editorial text-gold hover:text-charcoal"
                        >
                          {translations[language].common.edit}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-ivory p-5 border border-champagne/50 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-editorial text-stone">
                      {t.estimatedTotal}
                    </p>
                    <p className="font-serif text-3xl text-charcoal">
                      {formatEurCents(breakdown.totalPriceCents, language)}
                    </p>
                    <p className="text-[11px] text-stone mt-1">
                      {t.productionTime}: {formatLeadTimeRange(leadEstimate, language)}
                    </p>
                  </div>
                </div>

                {bagError && <p className="text-xs text-red-700">{bagError}</p>}

                <div className="space-y-3">
                  <button
                    type="button"
                    disabled={!breakdown.valid}
                    onClick={handleAddToBag}
                    className="btn-primary w-full gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {editingCartItemId
                      ? language === 'de'
                        ? 'Konfiguration aktualisieren'
                        : 'Update Ring in Bag'
                      : t.addToBag}
                  </button>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Link to="/appointments" className="btn-secondary gap-2">
                      <Calendar className="w-4 h-4" />
                      {t.bookConsultation}
                    </Link>
                    <button type="button" onClick={handleShare} className="btn-secondary gap-2">
                      {shareCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                      {shareCopied ? t.shareCopied : t.shareDesign}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Step Prev / Next Navigation */}
            <div className="mt-10 pt-6 border-t border-champagne/40 flex items-center justify-between">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="btn-secondary py-2.5 px-5 gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                {t.prevStep}
              </button>
              {step < 6 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(6, s + 1))}
                  className="btn-primary py-2.5 px-6 gap-1.5"
                >
                  {t.nextStep}
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-ivory/95 backdrop-blur-sm border-t border-champagne px-4 py-3 flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-editorial text-stone">
            {t.estimatedTotal}
          </p>
          <p className="font-serif text-xl text-charcoal leading-none mt-0.5">
            {formatEurCents(breakdown.totalPriceCents, language)}
          </p>
        </div>
        {step < 6 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(6, s + 1))}
            className="btn-primary py-2.5 px-5 gap-1"
          >
            {t.nextStep}
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={!breakdown.valid}
            onClick={handleAddToBag}
            className="btn-primary py-2.5 px-5"
          >
            {t.addToBag}
          </button>
        )}
      </div>

      {/* Ring Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-ivory border border-champagne max-w-md w-full p-6 relative">
            <button
              type="button"
              onClick={() => setSizeGuideOpen(false)}
              className="absolute top-4 right-4 text-stone hover:text-charcoal"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-serif text-2xl mb-3">
              {language === 'de' ? 'Europäische Ringgrößen (EU)' : 'European Ring Size Guide'}
            </h3>
            <p className="text-xs text-stone mb-4">
              {language === 'de'
                ? 'Die EU-Ringgröße entspricht dem Innenumfang in Millimetern.'
                : 'European ring sizes correspond to the inner circumference in millimetres.'}
            </p>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-champagne text-stone uppercase text-[10px]">
                  <th className="py-2">EU</th>
                  <th className="py-2">Ø (mm)</th>
                  <th className="py-2">US</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-champagne/40">
                {[
                  ['48', '15.3 mm', '4.5'],
                  ['50', '15.9 mm', '5.25'],
                  ['52', '16.5 mm', '6'],
                  ['54', '17.2 mm', '6.75'],
                  ['56', '17.8 mm', '7.5'],
                  ['58', '18.5 mm', '8.25'],
                  ['60', '19.1 mm', '9'],
                ].map(([eu, mm, us]) => (
                  <tr key={eu}>
                    <td className="py-2 font-medium">{eu}</td>
                    <td className="py-2 text-stone">{mm}</td>
                    <td className="py-2 text-stone">{us}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-ivory border border-champagne max-w-sm w-full p-6">
            <h3 className="font-serif text-2xl mb-2">
              {language === 'de' ? 'Konfiguration zurücksetzen?' : 'Reset Ring Design?'}
            </h3>
            <p className="text-xs text-stone mb-6">
              {language === 'de'
                ? 'Alle aktuellen Auswahlen werden auf die Standardwerte zurückgesetzt.'
                : 'Your current ring selections will return to the starting template.'}
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="btn-secondary py-2 px-4"
              >
                {translations[language].common.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetRingDraft();
                  setStep(1);
                  setResetConfirmOpen(false);
                }}
                className="btn-primary py-2 px-4"
              >
                {t.resetDesign}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
