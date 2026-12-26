import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../stores/useStore';
import { translations } from '../../i18n/translations';
import { X } from 'lucide-react';

export const LuxuryFooter: React.FC = () => {
  const { language, setLanguage, siteSettings } = useStore();
  const t = translations[language];
  const [legalDialog, setLegalDialog] = useState<'privacy' | 'terms' | null>(null);

  return (
    <footer className="bg-charcoal text-ivory/90 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-12 border-b border-ivory/15">
          {/* Brand Column */}
          <div>
            <p className="font-serif text-3xl tracking-[0.26em] text-ivory font-light">MANOV</p>
            <p className="text-[10px] uppercase tracking-[0.28em] text-champagne mt-1">
              {t.brand.city}
            </p>
            <p className="text-xs text-ivory/70 leading-relaxed mt-5">
              {language === 'de'
                ? 'Feinschmuck & Lab-Grown Diamanten in Wien. Inoffizieller E-Commerce-Konzeptprototyp zur Präsentation moderner Luxus-Erlebnisse.'
                : 'Fine lab-grown diamond jewellery in Vienna. Unofficial e-commerce concept prototype demonstrating ready-to-ship & bespoke digital commerce.'}
            </p>
            <div className="mt-6 inline-flex border border-ivory/25 text-[10px] tracking-editorial">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 transition-colors ${
                  language === 'en' ? 'bg-ivory text-charcoal' : 'text-ivory/70 hover:text-ivory'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('de')}
                className={`px-3 py-1 transition-colors ${
                  language === 'de' ? 'bg-ivory text-charcoal' : 'text-ivory/70 hover:text-ivory'
                }`}
              >
                DE
              </button>
            </div>
          </div>

          {/* Collections */}
          <div>
            <p className="text-[11px] uppercase tracking-editorial text-champagne mb-4">
              {t.nav.allCollections}
            </p>
            <ul className="space-y-2.5 text-xs text-ivory/75">
              <li>
                <Link to="/collections/engagement-rings" className="hover:text-ivory transition-colors">
                  {t.nav.engagementRings}
                </Link>
              </li>
              <li>
                <Link to="/collections/earrings" className="hover:text-ivory transition-colors">
                  {t.nav.earrings}
                </Link>
              </li>
              <li>
                <Link to="/collections/necklaces" className="hover:text-ivory transition-colors">
                  {t.nav.necklaces}
                </Link>
              </li>
              <li>
                <Link to="/collections/bracelets" className="hover:text-ivory transition-colors">
                  {t.nav.bracelets}
                </Link>
              </li>
              <li>
                <Link to="/collections/tennis-jewellery" className="hover:text-ivory transition-colors">
                  {t.nav.tennisJewellery}
                </Link>
              </li>
              <li>
                <Link to="/ready-to-ship" className="hover:text-ivory transition-colors">
                  {t.nav.readyToShip}
                </Link>
              </li>
            </ul>
          </div>

          {/* Atelier & Services */}
          <div>
            <p className="text-[11px] uppercase tracking-editorial text-champagne mb-4">
              {language === 'de' ? 'Atelier & Service' : 'Atelier & Client Care'}
            </p>
            <ul className="space-y-2.5 text-xs text-ivory/75">
              <li>
                <Link to="/design-your-ring" className="hover:text-ivory transition-colors">
                  {t.nav.designYourRing}
                </Link>
              </li>
              <li>
                <Link to="/made-to-order" className="hover:text-ivory transition-colors">
                  {t.nav.madeToOrder}
                </Link>
              </li>
              <li>
                <Link to="/bespoke" className="hover:text-ivory transition-colors">
                  {t.nav.bespoke}
                </Link>
              </li>
              <li>
                <Link to="/appointments" className="hover:text-ivory transition-colors">
                  {t.nav.appointments}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-ivory transition-colors">
                  {t.nav.ourStory}
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-champagne hover:text-ivory transition-colors">
                  {t.nav.adminDemo}
                </Link>
              </li>
            </ul>
          </div>

          {/* Boutique & Contact */}
          <div>
            <p className="text-[11px] uppercase tracking-editorial text-champagne mb-4">
              {t.nav.contact}
            </p>
            <p className="text-xs text-ivory/75 leading-relaxed">{siteSettings.boutiqueAddress}</p>
            <p className="text-xs text-ivory/60 mt-2 leading-relaxed">
              {language === 'de' ? siteSettings.boutiqueHoursDe : siteSettings.boutiqueHoursEn}
            </p>
            <div className="mt-4 space-y-2 text-xs">
              <Link to="/contact" className="block text-champagne hover:text-ivory">
                {language === 'de' ? 'Kontakt & Beratung' : 'Contact & Concierge'} →
              </Link>
              <a
                href="https://manov.at"
                target="_blank"
                rel="noreferrer"
                className="block text-ivory/60 hover:text-ivory"
              >
                {language === 'de' ? 'Offizielle Markenreferenz: manov.at' : 'Official brand reference: manov.at'}
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Unofficial Prototype Disclosure */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-ivory/55">
          <p>
            {language === 'de'
              ? 'Inoffizieller Konzept-Prototyp. Keine autorisierte oder beauftragte Website von Juwelier Manov. Alle Preise, Bestände und Bestellungen sind fiktive Demonstrationsdaten.'
              : 'Unofficial demonstration concept. Not an authorised or commissioned MANOV website. All prices, stock levels, orders and bookings are fictional demonstration data.'}
          </p>
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setLegalDialog('privacy')}
              className="hover:text-ivory transition-colors"
            >
              {language === 'de' ? 'Datenschutz (Demo)' : 'Privacy (Demo)'}
            </button>
            <button
              type="button"
              onClick={() => setLegalDialog('terms')}
              className="hover:text-ivory transition-colors"
            >
              {language === 'de' ? 'AGB (Demo)' : 'Terms (Demo)'}
            </button>
          </div>
        </div>
      </div>

      {/* Legal Demonstration Dialog */}
      {legalDialog && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-ivory text-charcoal max-w-lg w-full p-8 border border-champagne relative">
            <button
              type="button"
              onClick={() => setLegalDialog(null)}
              className="absolute top-5 right-5 text-stone hover:text-charcoal"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-serif text-2xl mb-4">
              {legalDialog === 'privacy'
                ? language === 'de'
                  ? 'Datenschutzhinweis (Prototyp)'
                  : 'Privacy Notice (Prototype)'
                : language === 'de'
                  ? 'Nutzungsbedingungen (Prototyp)'
                  : 'Terms of Demonstration (Prototype)'}
            </h3>
            <p className="text-sm text-stone leading-relaxed">
              {legalDialog === 'privacy'
                ? language === 'de'
                  ? 'Dieser inoffizielle Prototyp läuft vollständig lokal in Ihrem Browser. Eingegebene Formulardaten, Bestellungen, Termine und hochgeladene Referenzbilder werden ausschließlich im lokalen Browserspeicher (LocalStorage) abgelegt und niemals an externe Server übermittelt.'
                  : 'This unofficial concept prototype runs entirely locally in your browser. Form inputs, simulated orders, appointments and uploaded reference images are stored exclusively in local browser storage and are never transmitted to external servers.'
                : language === 'de'
                  ? 'Alle dargestellten Schmuckstücke, EUR-Preise, Karat-Kalkulationen und Lieferzeiten sind fiktive Demonstrationswerte. Es kommen keine verbindlichen Kaufverträge zustande. In einer späteren Shopify-Produktionsumgebung gelten die verbindlichen AGB und serverseitigen Preise des Händlers.'
                  : 'All jewellery items, EUR prices, carat calculations and delivery windows shown here are fictional demonstration figures. No binding commercial transactions occur. In a future production Shopify deployment, merchant terms and server-validated pricing apply.'}
            </p>
            <button
              type="button"
              onClick={() => setLegalDialog(null)}
              className="btn-primary mt-6"
            >
              {t.common.close}
            </button>
          </div>
        </div>
      )}
    </footer>
  );
};
