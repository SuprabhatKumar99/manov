import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X, RotateCcw, Shield, ArrowRight } from 'lucide-react';
import { useStore } from '../../stores/useStore';

export const PresentationMode: React.FC = () => {
  const { language, resetAllDemoData } = useStore();
  const [open, setOpen] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const handleReset = () => {
    resetAllDemoData();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 2500);
  };

  return (
    <>
      {/* Discreet Floating Pill */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 bg-charcoal/90 text-ivory px-3.5 py-2 text-[10px] uppercase tracking-editorial border border-gold/40 hover:bg-charcoal transition-colors"
      >
        <span>{language === 'de' ? 'Konzept-Vorschau' : 'Concept Preview'}</span>
      </button>

      {/* Presentation Overview Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Client Presentation Mode"
        >
          <div className="bg-ivory border border-champagne max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 relative">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-5 right-5 text-stone hover:text-charcoal"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-[10px] uppercase tracking-editorial text-gold mb-2">
              {language === 'de'
                ? 'INOFFIZIELLER KONZEPT-PROTOTYP · KUNDENPRÄSENTATION'
                : 'UNOFFICIAL CONCEPT PROTOTYPE · CLIENT PRESENTATION'}
            </p>
            <h2 className="font-serif text-3xl text-charcoal mb-3">
              MANOV Vienna — E-Commerce Architecture Preview
            </h2>
            <p className="text-sm text-stone leading-relaxed mb-6">
              {language === 'de'
                ? 'Dieser interaktive Prototyp demonstriert die Verbindung von sofort verfügbarem Feinschmuck und einem maßgeschneiderten Verlobungsring-Konfigurator in einem einheitlichen Luxus-Erlebnis.'
                : 'This interactive prototype demonstrates how ready-to-ship fine jewellery and a bespoke engagement ring configurator can coexist in one cohesive luxury storefront, engineered for future Shopify Storefront & Admin API migration.'}
            </p>

            <div className="grid sm:grid-cols-2 gap-3 text-xs mb-6">
              {[
                {
                  title: language === 'de' ? 'Sofort verfügbarer Katalog' : 'Ready-to-Ship Catalogue',
                  desc:
                    language === 'de'
                      ? '32 Demo-Stücke mit Filterung, Schnellansicht & Bestandsprüfung.'
                      : '32 demo pieces with live filters, quick-view & stock validation.',
                  to: '/ready-to-ship',
                },
                {
                  title: language === 'de' ? 'Verlobungsring-Konfigurator' : 'Engagement Ring Configurator',
                  desc:
                    language === 'de'
                      ? '6 Schritte, dynamische SVG-Vorschau, 10 Schliffe, 8 Fassungen, 6 Metalle.'
                      : '6 steps, dynamic SVG preview, 10 shapes, 8 settings & 6 gold options.',
                  to: '/design-your-ring',
                },
                {
                  title: language === 'de' ? 'Deterministische Preis-Engine' : 'Deterministic Pricing Engine',
                  desc:
                    language === 'de'
                      ? 'Euro-Cent-Berechnung, Kompatibilitätsregeln & Admin-Steuerung.'
                      : 'Integer EUR-cent engine, compatibility rules & instant admin updates.',
                  to: '/admin/pricing',
                },
                {
                  title: language === 'de' ? 'Boutique & Maßanfertigung' : 'Boutique & Bespoke',
                  desc:
                    language === 'de'
                      ? 'Wiener Terminbuchung (Europe/Vienna) & Bildupload für Sonderanfertigungen.'
                      : 'Vienna appointment booking & bespoke request form with image uploads.',
                  to: '/appointments',
                },
              ].map((card) => (
                <Link
                  key={card.to}
                  to={card.to}
                  onClick={() => setOpen(false)}
                  className="p-4 bg-white border border-champagne/60 hover:border-gold transition-colors block"
                >
                  <p className="font-medium text-charcoal mb-1 flex items-center justify-between">
                    {card.title}
                    <ArrowRight className="w-3.5 h-3.5 text-gold" />
                  </p>
                  <p className="text-stone leading-relaxed">{card.desc}</p>
                </Link>
              ))}
            </div>

            <div className="bg-linen/70 border border-champagne/60 p-4 text-xs text-stone leading-relaxed mb-6">
              <strong className="text-charcoal font-medium">
                {language === 'de' ? 'Shopify-Produktionspfad:' : 'Proposed Shopify Production Path:'}
              </strong>{' '}
              {language === 'de'
                ? 'Katalog, Bestände und Bestellungen migrieren auf native Shopify-Produkte, Metaobjects für Konfigurator-Regeln sowie serverseitige Preisvalidierung (Shopify Functions / Cart Transform).'
                : 'Products and inventory map to native Shopify Products/Variants; configurator matrices map to Shopify Metaobjects; checkout pricing is validated server-side via Shopify Functions / Cart Transform API.'}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-champagne/50">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/admin"
                  onClick={() => setOpen(false)}
                  className="btn-primary py-2.5 px-5 inline-flex items-center gap-2"
                >
                  <Shield className="w-3.5 h-3.5" />
                  {language === 'de' ? 'Admin-Demo öffnen' : 'Explore Admin Demo'}
                </Link>
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn-secondary py-2.5 px-4 inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {resetDone
                    ? language === 'de'
                      ? 'Demo-Daten zurückgesetzt'
                      : 'Demo Data Reset'
                    : language === 'de'
                      ? 'Demo-Daten zurücksetzen'
                      : 'Reset Demo Data'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs uppercase tracking-editorial text-stone hover:text-charcoal"
              >
                {language === 'de' ? 'Schließen' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
