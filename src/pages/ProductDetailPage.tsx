import React, { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  Heart,
  Maximize2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../stores/useStore';
import { translations } from '../i18n/translations';
import { formatEurCents } from '../features/pricing/pricingEngine';
import {
  estimateReadyToShipLeadTime,
  formatLeadTimeRange,
} from '../features/pricing/leadTimeEngine';
import { formatMetalLabel, getMetalSwatchHex, usePageMeta } from '../utils/formatters';
import { ProductCard } from '../components/jewellery/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    language,
    products,
    leadTimeConfig,
    pricingConfig,
    wishlist,
    toggleWishlist,
    addReadyToShipToCart,
  } = useStore();
  const t = translations[language];

  const product = products.find((p) => p.slug === slug);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState(product?.availableSizes[0] ?? '52');
  const [engraving, setEngraving] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'diamond' | 'care' | 'delivery'>(
    'details'
  );
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  usePageMeta(
    product ? product.name[language] : 'Product Not Found',
    product ? product.description[language] : 'MANOV Vienna fine jewellery.'
  );

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 4);
  }, [product, products]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-4xl mb-4">
          {language === 'de' ? 'Schmuckstück nicht gefunden' : 'Piece Not Found'}
        </h1>
        <Link to="/collections" className="btn-primary">
          {t.nav.allCollections}
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);
  const leadEstimate = estimateReadyToShipLeadTime(product.availability, leadTimeConfig);
  const effectiveUnitPrice =
    product.priceCents +
    (product.supportsEngraving && engraving.trim() ? pricingConfig.engravingChargeCents : 0);

  const handleAddToBag = () => {
    const res = addReadyToShipToCart({
      productId: product.id,
      size: selectedSize || product.availableSizes[0] || 'One Size',
      engraving,
      quantity,
    });
    if (res.ok) {
      setFeedback({ type: 'ok', msg: t.product.addedToBag });
      setTimeout(() => setFeedback(null), 2500);
    } else {
      setFeedback({
        type: 'err',
        msg: res.error === 'EXCEEDS_STOCK' ? t.product.exceedsStock : t.product.outOfStockMsg,
      });
    }
  };

  return (
    <div className="pb-24 lg:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-editorial text-stone mb-8 flex flex-wrap gap-2">
          <Link to="/" className="hover:text-charcoal">
            MANOV
          </Link>
          <span>/</span>
          <Link to={`/collections/${product.category}`} className="hover:text-charcoal">
            {product.category.replace('-', ' ')}
          </Link>
          <span>/</span>
          <span className="text-charcoal">{product.name[language]}</span>
        </nav>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-square bg-[#F4F0E8] border border-champagne/50 overflow-hidden group">
              <img
                src={product.images[activeImageIdx] ?? product.images[0]}
                alt={product.name[language]}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 cursor-zoom-in"
                onClick={() => setLightboxOpen(true)}
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute bottom-4 right-4 p-2.5 bg-ivory/90 text-charcoal hover:bg-white transition-colors"
                aria-label="Open fullscreen image"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-20 h-20 border overflow-hidden ${
                      idx === activeImageIdx ? 'border-charcoal' : 'border-champagne/60 opacity-70'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Purchase Details */}
          <div className="lg:col-span-5">
            <p className="text-[10px] uppercase tracking-editorial text-gold mb-2">
              {t.product.readyToShipBadge} · {product.goldPurity}{' '}
              {formatMetalLabel(product.metalColour, language)}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-light text-charcoal mb-3">
              {product.name[language]}
            </h1>

            <div className="flex items-baseline gap-3 mb-5">
              <span className="text-2xl font-light text-charcoal">
                {formatEurCents(effectiveUnitPrice, language)}
              </span>
              {product.originalPriceCents && (
                <span className="text-sm text-stone line-through">
                  {formatEurCents(product.originalPriceCents, language)}
                </span>
              )}
            </div>

            <p className="text-sm text-stone leading-relaxed mb-7">
              {product.description[language]}
            </p>

            {/* Stock & Dispatch */}
            <div className="bg-white border border-champagne/50 p-4 mb-6 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    product.availability === 'out-of-stock'
                      ? 'bg-red-600'
                      : product.availability === 'low-stock'
                        ? 'bg-amber-600'
                        : 'bg-emerald-700'
                  }`}
                />
                <span className="text-charcoal font-medium">
                  {product.availability === 'out-of-stock'
                    ? t.product.outOfStockMsg
                    : `${product.inventoryQty} ${t.product.stockAvailable}`}
                </span>
              </div>
              {product.availability !== 'out-of-stock' && (
                <div className="flex items-center gap-2 text-stone">
                  <Truck className="w-3.5 h-3.5 text-gold" />
                  <span>
                    {t.product.estimatedDispatch}:{' '}
                    <strong className="text-charcoal font-normal">
                      {formatLeadTimeRange(leadEstimate, language)}
                    </strong>
                  </span>
                </div>
              )}
            </div>

            {/* Available Metals Reference */}
            <div className="mb-6">
              <span className="label-luxury">{t.product.selectMetal}</span>
              <div className="flex items-center gap-2.5">
                {product.availableMetals.map((m) => (
                  <span
                    key={m}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 border text-xs ${
                      m === product.metalColour
                        ? 'border-charcoal bg-white text-charcoal'
                        : 'border-champagne/60 text-stone'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-charcoal/20"
                      style={{ backgroundColor: getMetalSwatchHex(m) }}
                    />
                    {formatMetalLabel(m, language)}
                  </span>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="mb-6">
              <span className="label-luxury">{t.product.selectSize}</span>
              <div className="flex flex-wrap gap-2">
                {product.availableSizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3.5 py-2 text-xs border transition-colors ${
                      selectedSize === sz
                        ? 'border-charcoal bg-charcoal text-ivory'
                        : 'border-champagne bg-white text-charcoal hover:border-charcoal'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Engraving */}
            {product.supportsEngraving && (
              <div className="mb-6">
                <div className="flex justify-between items-center">
                  <label htmlFor="pdp-engraving" className="label-luxury">
                    {t.product.engravingOptional} (+
                    {formatEurCents(pricingConfig.engravingChargeCents, language)})
                  </label>
                  <span className="text-[10px] text-stone">
                    {engraving.length}/{pricingConfig.engravingMaxLength}
                  </span>
                </div>
                <input
                  id="pdp-engraving"
                  type="text"
                  maxLength={pricingConfig.engravingMaxLength}
                  value={engraving}
                  onChange={(e) => setEngraving(e.target.value)}
                  placeholder={t.product.engravingPlaceholder}
                  className="input-luxury py-2.5 text-xs"
                />
              </div>
            )}

            {/* Quantity & CTA */}
            <div className="flex items-center gap-3 mb-4">
              <div className="inline-flex items-center border border-champagne bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-charcoal hover:text-gold"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-xs font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.inventoryQty), q + 1))
                  }
                  className="p-3 text-charcoal hover:text-gold"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.availability === 'out-of-stock'}
                onClick={handleAddToBag}
                className="btn-primary flex-1 gap-2"
              >
                {feedback?.type === 'ok' ? (
                  <>
                    <Check className="w-4 h-4" />
                    {feedback.msg}
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    {t.product.addToBag}
                  </>
                )}
              </button>
            </div>

            {feedback?.type === 'err' && (
              <p className="text-xs text-red-700 mb-3">{feedback.msg}</p>
            )}

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="btn-secondary w-full gap-2 mb-8"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-gold text-gold' : ''}`} />
              {isWishlisted ? t.product.savedInWishlist : t.product.saveToWishlist}
            </button>

            {/* Detail Tabs */}
            <div className="border-t border-champagne/60 pt-6">
              <div className="flex flex-wrap gap-5 border-b border-champagne/50 pb-3 mb-4 text-[11px] uppercase tracking-editorial">
                {(
                  [
                    ['details', t.product.detailsTab],
                    ['diamond', t.product.diamondTab],
                    ['care', t.product.careTab],
                    ['delivery', t.product.deliveryTab],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`pb-1 transition-colors ${
                      activeTab === key
                        ? 'text-charcoal border-b border-charcoal font-medium'
                        : 'text-stone hover:text-charcoal'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="text-xs text-stone leading-relaxed space-y-2">
                {activeTab === 'details' && (
                  <>
                    <p>{product.description[language]}</p>
                    <p>
                      Metal: {product.goldPurity} {formatMetalLabel(product.metalColour, language)}
                    </p>
                  </>
                )}
                {activeTab === 'diamond' && (
                  <ul className="space-y-1.5">
                    <li>Shape: {product.diamondShape.toUpperCase()}</li>
                    <li>Total Carat Weight: {product.caratWeight.toFixed(2)} ct (Lab-Grown)</li>
                    <li>Colour Grade: {product.diamondColour}</li>
                    <li>Clarity Grade: {product.diamondClarity}</li>
                  </ul>
                )}
                {activeTab === 'care' && (
                  <p>
                    {language === 'de'
                      ? 'Reinigen Sie Ihren Diamantschmuck sanft mit lauwarmem Wasser, milder Seife und einer weichen Bürste. Bewahren Sie jedes Stück separat in seinem Samtetui auf.'
                      : 'Clean your lab-grown diamond jewellery gently with lukewarm water, mild soap and a soft brush. Store each piece separately in its velvet presentation box.'}
                  </p>
                )}
                {activeTab === 'delivery' && (
                  <p className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                    <span>
                      {language === 'de'
                        ? 'Vollversicherter Versand innerhalb Österreichs und Deutschlands oder persönliche Abholung in unserer Wiener Boutique (Demonstrationsbedingungen).'
                        : 'Fully insured courier dispatch across Austria and Germany, or complimentary private collection at our Vienna boutique (demonstration terms).'}
                    </span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-24 pt-16 border-t border-champagne/50">
            <h2 className="font-serif text-3xl font-light text-charcoal mb-10">
              {t.product.relatedTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Purchase Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-ivory/95 backdrop-blur-sm border-t border-champagne px-4 py-3 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-charcoal truncate max-w-[160px]">
            {product.name[language]}
          </p>
          <p className="text-sm text-charcoal">{formatEurCents(effectiveUnitPrice, language)}</p>
        </div>
        <button
          type="button"
          disabled={product.availability === 'out-of-stock'}
          onClick={handleAddToBag}
          className="btn-primary py-2.5 px-5"
        >
          {t.product.addToBag}
        </button>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/90 flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 text-ivory hover:text-champagne"
            aria-label="Close fullscreen image"
          >
            <X className="w-7 h-7" />
          </button>
          <img
            src={product.images[activeImageIdx] ?? product.images[0]}
            alt={product.name[language]}
            className="max-h-[85vh] max-w-[90vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
