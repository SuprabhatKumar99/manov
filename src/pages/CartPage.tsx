import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Edit3, Minus, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { translations } from '../i18n/translations';
import { formatEurCents } from '../features/pricing/pricingEngine';
import { formatLeadTimeRange } from '../features/pricing/leadTimeEngine';
import { RingVisualisation } from '../features/visualisation/RingVisualisation';
import { formatMetalLabel, usePageMeta } from '../utils/formatters';

export const CartPage: React.FC = () => {
  const {
    language,
    cart,
    catalog,
    pricingConfig,
    updateCartItemQuantity,
    removeCartItem,
    setRingDraft,
  } = useStore();
  const t = translations[language].cart;
  const navigate = useNavigate();
  const [stockError, setStockError] = useState<string | null>(null);

  usePageMeta(t.title, 'Review your MANOV Vienna shopping bag.');

  const subtotalCents = cart.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
  const shippingCents =
    subtotalCents === 0 || subtotalCents >= pricingConfig.freeShippingThresholdCents
      ? 0
      : pricingConfig.shippingStandardCents;
  const totalCents = subtotalCents + shippingCents;

  const handleQtyChange = (id: string, qty: number) => {
    const res = updateCartItemQuantity(id, qty);
    if (!res.ok) {
      setStockError(translations[language].product.exceedsStock);
      setTimeout(() => setStockError(null), 3000);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-4xl font-light text-charcoal mb-3">{t.emptyTitle}</h1>
        <p className="text-sm text-stone mb-8">{t.emptyCopy}</p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/ready-to-ship" className="btn-primary">
            {translations[language].nav.readyToShip}
          </Link>
          <Link to="/design-your-ring" className="btn-secondary">
            {translations[language].nav.designYourRing}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-serif text-4xl font-light text-charcoal mb-10">{t.title}</h1>

      {stockError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-xs text-red-800">
          {stockError}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Line Items */}
        <div className="lg:col-span-8 divide-y divide-champagne/50 border-y border-champagne/50">
          {cart.map((item) => {
            if (item.kind === 'ready-to-ship') {
              return (
                <div key={item.id} className="py-6 flex flex-col sm:flex-row gap-6">
                  <Link
                    to={`/product/${item.slug}`}
                    className="w-28 h-28 bg-[#F4F0E8] border border-champagne/40 shrink-0 overflow-hidden"
                  >
                    <img
                      src={item.image}
                      alt={item.name[language]}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex justify-between gap-4">
                      <div>
                        <p className="text-[10px] uppercase tracking-editorial text-gold">
                          {translations[language].product.readyToShipBadge}
                        </p>
                        <Link
                          to={`/product/${item.slug}`}
                          className="font-serif text-xl text-charcoal hover:text-gold"
                        >
                          {item.name[language]}
                        </Link>
                        <p className="text-xs text-stone mt-1">
                          {item.goldPurity} {formatMetalLabel(item.metalColour, language)} ·{' '}
                          {translations[language].product.selectSize}: {item.size}
                        </p>
                        {item.engraving && (
                          <p className="text-xs text-stone mt-0.5 italic">
                            Engraving: “{item.engraving}”
                          </p>
                        )}
                      </div>
                      <p className="text-sm font-medium text-charcoal shrink-0">
                        {formatEurCents(item.unitPriceCents * item.quantity, language)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <div className="inline-flex items-center border border-champagne bg-white">
                        <button
                          type="button"
                          onClick={() => handleQtyChange(item.id, item.quantity - 1)}
                          className="p-2 text-charcoal hover:text-gold"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => handleQtyChange(item.id, item.quantity + 1)}
                          className="p-2 text-charcoal hover:text-gold"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.id)}
                        className="inline-flex items-center gap-1 text-xs text-stone hover:text-charcoal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t.remove}
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            // Made-to-Order Custom Ring Snapshot
            const cfg = item.configuration;
            const setting = catalog.settings.find((s) => s.id === cfg.settingId);
            const shape = catalog.shapes.find((s) => s.id === cfg.shapeId);
            const metal = catalog.metals.find((m) => m.id === cfg.metalId);

            return (
              <div key={item.id} className="py-6 flex flex-col sm:flex-row gap-6">
                <div className="w-28 sm:w-36 shrink-0">
                  <RingVisualisation
                    settingId={cfg.settingId}
                    shapeId={cfg.shapeId}
                    metalId={cfg.metalId}
                    carat={cfg.carat}
                    engraving={cfg.engraving}
                    lang={language}
                    compact
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-editorial text-gold">
                        {t.customRingLabel}
                      </p>
                      <h3 className="font-serif text-xl text-charcoal mt-0.5">
                        {setting?.name[language]} · {cfg.carat.toFixed(2)} ct{' '}
                        {shape?.name[language]}
                      </h3>
                      <p className="text-xs text-stone mt-1">
                        {metal?.name[language]} · {cfg.colour} / {cfg.clarity}
                        {cfg.cut ? ` / ${cfg.cut}` : ''} · EU {cfg.ringSizeEu}
                      </p>
                      {cfg.engraving && (
                        <p className="text-xs text-stone mt-0.5 italic">
                          Engraving: “{cfg.engraving}”
                        </p>
                      )}
                      <p className="text-[11px] text-stone mt-1">
                        {translations[language].configurator.productionTime}:{' '}
                        {formatLeadTimeRange(item.leadTime, language)}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-charcoal shrink-0">
                      {formatEurCents(item.unitPriceCents * item.quantity, language)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setRingDraft(cfg, item.id);
                        navigate('/design-your-ring');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs text-gold hover:text-charcoal"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      {t.editConfiguration}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCartItem(item.id)}
                      className="inline-flex items-center gap-1 text-xs text-stone hover:text-charcoal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {t.remove}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4 bg-white border border-champagne/60 p-6 sm:p-8 space-y-5">
          <h2 className="font-serif text-2xl text-charcoal">
            {language === 'de' ? 'Zusammenfassung' : 'Order Summary'}
          </h2>
          <div className="space-y-3 text-xs border-b border-champagne/40 pb-5">
            <div className="flex justify-between">
              <span className="text-stone">{t.subtotal}</span>
              <span className="text-charcoal">{formatEurCents(subtotalCents, language)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone">{t.shipping}</span>
              <span className="text-charcoal">
                {shippingCents === 0 ? t.complimentary : formatEurCents(shippingCents, language)}
              </span>
            </div>
          </div>

          <div className="flex justify-between items-baseline">
            <span className="text-xs uppercase tracking-editorial text-charcoal">
              {t.estimatedTotal}
            </span>
            <span className="font-serif text-3xl text-charcoal">
              {formatEurCents(totalCents, language)}
            </span>
          </div>

          <Link to="/checkout" className="btn-primary w-full gap-2">
            {t.proceedCheckout}
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/collections" className="btn-secondary w-full">
            {t.continueShopping}
          </Link>
        </aside>
      </div>
    </div>
  );
};
