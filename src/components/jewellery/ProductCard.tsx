import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye } from 'lucide-react';
import type { Product } from '../../types';
import { useStore } from '../../stores/useStore';
import { formatEurCents } from '../../features/pricing/pricingEngine';
import { getMetalSwatchHex } from '../../utils/formatters';
import { translations } from '../../i18n/translations';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { language, wishlist, toggleWishlist } = useStore();
  const t = translations[language].catalogue;
  const isWishlisted = wishlist.includes(product.id);

  return (
    <article className="group flex flex-col">
      {/* Image Frame */}
      <div className="relative aspect-square bg-[#F4F0E8] border border-champagne/40 overflow-hidden mb-4">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            alt={product.name[language]}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-600 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Subtle status label only when sold out or low stock */}
        {product.availability === 'out-of-stock' && (
          <span className="absolute top-3 left-3 bg-charcoal/85 text-ivory text-[10px] uppercase tracking-editorial px-2.5 py-1">
            {t.outOfStock}
          </span>
        )}
        {product.availability === 'low-stock' && (
          <span className="absolute top-3 left-3 bg-ivory/90 text-charcoal border border-champagne text-[10px] uppercase tracking-editorial px-2.5 py-1">
            {t.lowStock}
          </span>
        )}

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 p-2 bg-ivory/85 hover:bg-white text-charcoal transition-colors"
        >
          <Heart
            className={`w-4 h-4 stroke-[1.5] ${
              isWishlisted ? 'fill-gold text-gold' : 'text-charcoal'
            }`}
          />
        </button>

        {/* Quick View Hover Bar */}
        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="absolute inset-x-3 bottom-3 bg-ivory/95 text-charcoal border border-champagne/70 py-2.5 text-[10px] uppercase tracking-editorial flex items-center justify-center gap-2 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus:opacity-100 transition-all duration-300 hover:bg-charcoal hover:text-ivory"
          >
            <Eye className="w-3.5 h-3.5" />
            {t.quickView}
          </button>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1">
        <div className="flex items-center gap-1.5 mb-2">
          {product.availableMetals.map((metal) => (
            <span
              key={metal}
              title={metal.replace('-', ' ')}
              className="w-3 h-3 rounded-full border border-charcoal/20"
              style={{ backgroundColor: getMetalSwatchHex(metal) }}
            />
          ))}
          <span className="text-[10px] uppercase tracking-editorial text-stone ml-1">
            {product.goldPurity} · {product.caratWeight.toFixed(2)} ct
          </span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="font-serif text-lg text-charcoal group-hover:text-gold transition-colors leading-snug"
        >
          {product.name[language]}
        </Link>

        <div className="mt-1.5 flex items-baseline gap-2.5">
          <span className="text-sm text-charcoal font-medium">
            {formatEurCents(product.priceCents, language)}
          </span>
          {product.originalPriceCents && (
            <span className="text-xs text-stone line-through">
              {formatEurCents(product.originalPriceCents, language)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
