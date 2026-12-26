import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { translations } from '../i18n/translations';
import { ProductCard } from '../components/jewellery/ProductCard';
import { RingVisualisation } from '../features/visualisation/RingVisualisation';
import { formatEurCents } from '../features/pricing/pricingEngine';
import { usePageMeta } from '../utils/formatters';

export const WishlistPage: React.FC = () => {
  const {
    language,
    products,
    wishlist,
    savedDesigns,
    deleteSavedDesign,
    setRingDraft,
  } = useStore();
  const navigate = useNavigate();

  usePageMeta(translations[language].nav.wishlist, 'Your saved MANOV Vienna pieces and custom ring designs.');

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      <div>
        <h1 className="font-serif text-4xl font-light text-charcoal mb-3">
          {translations[language].nav.wishlist}
        </h1>
        <p className="text-xs text-stone">
          {wishlistedProducts.length}{' '}
          {language === 'de' ? 'gespeicherte Stücke' : 'saved ready-to-ship pieces'} ·{' '}
          {savedDesigns.length}{' '}
          {language === 'de' ? 'gespeicherte Ring-Entwürfe' : 'saved custom ring designs'}
        </p>
      </div>

      {/* Saved Custom Designs */}
      {savedDesigns.length > 0 && (
        <section>
          <h2 className="font-serif text-2xl text-charcoal mb-6">
            {language === 'de' ? 'Gespeicherte Ring-Entwürfe' : 'Saved Engagement Ring Designs'}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedDesigns.map((design) => (
              <div key={design.id} className="bg-white border border-champagne/50 p-5 space-y-4">
                <RingVisualisation
                  settingId={design.configuration.settingId}
                  shapeId={design.configuration.shapeId}
                  metalId={design.configuration.metalId}
                  carat={design.configuration.carat}
                  lang={language}
                  compact
                />
                <div>
                  <h3 className="font-serif text-xl text-charcoal">{design.name}</h3>
                  <p className="text-sm text-charcoal mt-1">
                    {formatEurCents(design.totalPriceCents, language)}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-champagne/40">
                  <button
                    type="button"
                    onClick={() => {
                      setRingDraft(design.configuration, null);
                      navigate('/design-your-ring');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-editorial text-gold hover:text-charcoal"
                  >
                    {language === 'de' ? 'Im Konfigurator öffnen' : 'Open in Configurator'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSavedDesign(design.id)}
                    className="text-stone hover:text-charcoal p-1"
                    aria-label="Delete saved design"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Wishlisted Products */}
      <section>
        {wishlistedProducts.length === 0 ? (
          <div className="bg-white border border-champagne/50 p-12 text-center">
            <p className="font-serif text-2xl mb-3">
              {language === 'de' ? 'Ihre Merkliste ist leer.' : 'No saved jewellery pieces yet.'}
            </p>
            <Link to="/collections" className="btn-primary mt-2">
              {translations[language].nav.allCollections}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
