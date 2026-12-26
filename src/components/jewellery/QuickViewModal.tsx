import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Check, ShoppingBag } from 'lucide-react';
import type { Product } from '../../types';
import { useStore } from '../../stores/useStore';
import { formatEurCents } from '../../features/pricing/pricingEngine';
import { formatMetalLabel } from '../../utils/formatters';
import { translations } from '../../i18n/translations';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { language, addReadyToShipToCart } = useStore();
  const [selectedSize, setSelectedSize] = useState(product?.availableSizes[0] ?? '52');
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!product) return null;
  const t = translations[language];

  const handleAdd = () => {
    const res = addReadyToShipToCart({
      productId: product.id,
      size: selectedSize || product.availableSizes[0] || 'One Size',
      quantity: 1,
    });
    if (res.ok) {
      setError(null);
      setAdded(true);
      setTimeout(() => {
        setAdded(false);
        onClose();
      }, 900);
    } else {
      setError(
        res.error === 'EXCEEDS_STOCK' ? t.product.exceedsStock : t.product.outOfStockMsg
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-charcoal/55 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={product.name[language]}
    >
      <div className="bg-ivory border border-champagne max-w-3xl w-full grid md:grid-cols-2 relative overflow-hidden max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-1.5 bg-ivory/90 text-charcoal hover:text-gold"
          aria-label={t.common.close}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-square bg-[#F4F0E8]">
          <img
            src={product.images[0]}
            alt={product.name[language]}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-editorial text-gold mb-2">
              {t.product.readyToShipBadge} · {product.goldPurity}{' '}
              {formatMetalLabel(product.metalColour, language)}
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl text-charcoal mb-2">
              {product.name[language]}
            </h3>
            <p className="text-lg text-charcoal font-medium mb-4">
              {formatEurCents(product.priceCents, language)}
            </p>
            <p className="text-xs text-stone leading-relaxed mb-6">
              {product.description[language]}
            </p>

            {/* Specs strip */}
            <div className="grid grid-cols-3 gap-2 py-3 border-y border-champagne/50 text-center mb-5">
              <div>
                <p className="text-[10px] uppercase tracking-editorial text-stone">Carat</p>
                <p className="text-xs font-medium mt-0.5">{product.caratWeight.toFixed(2)} ct</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-editorial text-stone">Colour</p>
                <p className="text-xs font-medium mt-0.5">{product.diamondColour}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-editorial text-stone">Clarity</p>
                <p className="text-xs font-medium mt-0.5">{product.diamondClarity}</p>
              </div>
            </div>

            {/* Size selector */}
            <div className="mb-5">
              <label className="label-luxury">{t.product.selectSize}</label>
              <div className="flex flex-wrap gap-2">
                {product.availableSizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3 py-1.5 text-xs border transition-colors ${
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

            {error && <p className="text-xs text-red-700 mb-3">{error}</p>}
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={product.availability === 'out-of-stock'}
              onClick={handleAdd}
              className="btn-primary w-full gap-2"
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  {t.product.addedToBag}
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  {product.availability === 'out-of-stock'
                    ? t.catalogue.outOfStock
                    : t.product.addToBag}
                </>
              )}
            </button>
            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="btn-secondary w-full"
            >
              {t.catalogue.viewDetails}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
