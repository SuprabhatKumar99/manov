import React, { useMemo, useState, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Search, ArrowRight } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { translations } from '../i18n/translations';
import { ProductCard } from '../components/jewellery/ProductCard';
import { QuickViewModal } from '../components/jewellery/QuickViewModal';
import { usePageMeta, formatMetalLabel } from '../utils/formatters';
import type {
  AvailabilityStatus,
  DiamondShapeId,
  GoldPurity,
  JewelleryCategory,
  MetalColour,
  Product,
} from '../types';

interface CataloguePageProps {
  mode?: 'all' | 'ready-to-ship' | 'made-to-order';
}

export const CataloguePage: React.FC<CataloguePageProps> = ({ mode = 'all' }) => {
  const { category: routeCategory } = useParams<{ category?: JewelleryCategory }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { language, products, catalog } = useStore();
  const t = translations[language];

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [selectedCategory, setSelectedCategory] = useState<JewelleryCategory | 'all'>(
    routeCategory ?? 'all'
  );
  const [selectedMetal, setSelectedMetal] = useState<MetalColour | 'all'>('all');
  const [selectedPurity, setSelectedPurity] = useState<GoldPurity | 'all'>('all');
  const [selectedShape, setSelectedShape] = useState<DiamondShapeId | 'all'>('all');
  const [selectedAvailability, setSelectedAvailability] = useState<AvailabilityStatus | 'all'>(
    mode === 'ready-to-ship' ? 'in-stock' : 'all'
  );
  const [maxPriceEur, setMaxPriceEur] = useState<number>(10000);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>(
    'featured'
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    setSelectedCategory(routeCategory ?? 'all');
  }, [routeCategory]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setQuery(q);
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim().toLowerCase()), 180);
    return () => clearTimeout(timer);
  }, [query]);

  const pageTitle =
    mode === 'ready-to-ship'
      ? t.nav.readyToShip
      : mode === 'made-to-order'
        ? t.nav.madeToOrder
        : routeCategory
          ? {
              'engagement-rings': t.nav.engagementRings,
              earrings: t.nav.earrings,
              necklaces: t.nav.necklaces,
              bracelets: t.nav.bracelets,
              'tennis-jewellery': t.nav.tennisJewellery,
            }[routeCategory]
          : t.nav.allCollections;

  usePageMeta(pageTitle, `Explore ${pageTitle} at MANOV Vienna.`);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
        if (selectedMetal !== 'all' && !p.availableMetals.includes(selectedMetal)) return false;
        if (selectedPurity !== 'all' && p.goldPurity !== selectedPurity) return false;
        if (selectedShape !== 'all' && p.diamondShape !== selectedShape) return false;
        if (selectedAvailability !== 'all') {
          if (selectedAvailability === 'in-stock') {
            if (p.availability === 'out-of-stock') return false;
          } else if (p.availability !== selectedAvailability) {
            return false;
          }
        }
        if (p.priceCents > maxPriceEur * 100) return false;
        if (debouncedQuery) {
          const hay = `${p.name.en} ${p.name.de} ${p.description.en} ${p.description.de} ${p.diamondShape} ${p.category}`.toLowerCase();
          if (!hay.includes(debouncedQuery)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.priceCents - b.priceCents;
        if (sortBy === 'price-desc') return b.priceCents - a.priceCents;
        if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
        return Number(b.featured) - Number(a.featured);
      });
  }, [
    products,
    selectedCategory,
    selectedMetal,
    selectedPurity,
    selectedShape,
    selectedAvailability,
    maxPriceEur,
    debouncedQuery,
    sortBy,
  ]);

  const clearAllFilters = () => {
    setQuery('');
    setSearchParams({});
    setSelectedCategory(routeCategory ?? 'all');
    setSelectedMetal('all');
    setSelectedPurity('all');
    setSelectedShape('all');
    setSelectedAvailability(mode === 'ready-to-ship' ? 'in-stock' : 'all');
    setMaxPriceEur(10000);
  };

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (debouncedQuery) {
    activeChips.push({
      label: `"${debouncedQuery}"`,
      onRemove: () => {
        setQuery('');
        setSearchParams({});
      },
    });
  }
  if (!routeCategory && selectedCategory !== 'all') {
    activeChips.push({
      label: selectedCategory.replace('-', ' '),
      onRemove: () => setSelectedCategory('all'),
    });
  }
  if (selectedMetal !== 'all') {
    activeChips.push({
      label: formatMetalLabel(selectedMetal, language),
      onRemove: () => setSelectedMetal('all'),
    });
  }
  if (selectedPurity !== 'all') {
    activeChips.push({
      label: selectedPurity,
      onRemove: () => setSelectedPurity('all'),
    });
  }
  if (selectedShape !== 'all') {
    activeChips.push({
      label: selectedShape,
      onRemove: () => setSelectedShape('all'),
    });
  }
  if (maxPriceEur < 10000) {
    activeChips.push({
      label: `≤ €${maxPriceEur.toLocaleString()}`,
      onRemove: () => setMaxPriceEur(10000),
    });
  }

  const FilterPanel = (
    <div className="space-y-7">
      {/* Search */}
      <div>
        <label className="label-luxury">{language === 'de' ? 'Suche' : 'Search'}</label>
        <div className="relative">
          <Search className="w-4 h-4 text-stone absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            className="input-luxury pl-10 py-2.5 text-xs"
          />
        </div>
      </div>

      {/* Category (only if not locked to route) */}
      {!routeCategory && (
        <div>
          <label className="label-luxury">{t.catalogue.category}</label>
          <div className="space-y-1.5 text-xs">
            {(
              [
                ['all', t.catalogue.all],
                ['engagement-rings', t.nav.engagementRings],
                ['earrings', t.nav.earrings],
                ['necklaces', t.nav.necklaces],
                ['bracelets', t.nav.bracelets],
                ['tennis-jewellery', t.nav.tennisJewellery],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setSelectedCategory(val)}
                className={`block w-full text-left py-1 transition-colors ${
                  selectedCategory === val
                    ? 'text-charcoal font-medium underline underline-offset-4 decoration-gold'
                    : 'text-stone hover:text-charcoal'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="label-luxury mb-0">{t.catalogue.priceRange}</label>
          <span className="text-xs text-charcoal">≤ €{maxPriceEur.toLocaleString()}</span>
        </div>
        <input
          type="range"
          min={800}
          max={10000}
          step={200}
          value={maxPriceEur}
          onChange={(e) => setMaxPriceEur(Number(e.target.value))}
          className="w-full accent-charcoal"
        />
      </div>

      {/* Metal Colour */}
      <div>
        <label className="label-luxury">{t.catalogue.metalColour}</label>
        <div className="flex flex-wrap gap-2">
          {(['all', 'yellow-gold', 'white-gold', 'rose-gold'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setSelectedMetal(m)}
              className={`px-3 py-1.5 text-xs border transition-colors ${
                selectedMetal === m
                  ? 'border-charcoal bg-charcoal text-ivory'
                  : 'border-champagne bg-white text-charcoal hover:border-charcoal'
              }`}
            >
              {m === 'all' ? t.catalogue.all : formatMetalLabel(m, language)}
            </button>
          ))}
        </div>
      </div>

      {/* Gold Purity */}
      <div>
        <label className="label-luxury">{t.catalogue.goldPurity}</label>
        <div className="flex gap-2">
          {(['all', '14K', '18K'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setSelectedPurity(p)}
              className={`px-3 py-1.5 text-xs border transition-colors ${
                selectedPurity === p
                  ? 'border-charcoal bg-charcoal text-ivory'
                  : 'border-champagne bg-white text-charcoal hover:border-charcoal'
              }`}
            >
              {p === 'all' ? t.catalogue.all : p}
            </button>
          ))}
        </div>
      </div>

      {/* Diamond Shape */}
      <div>
        <label className="label-luxury">{t.catalogue.diamondShape}</label>
        <select
          value={selectedShape}
          onChange={(e) => setSelectedShape(e.target.value as DiamondShapeId | 'all')}
          className="input-luxury py-2 text-xs"
        >
          <option value="all">{t.catalogue.all}</option>
          {catalog.shapes.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name[language]}
            </option>
          ))}
        </select>
      </div>

      {/* Availability */}
      <div>
        <label className="label-luxury">{t.catalogue.availability}</label>
        <select
          value={selectedAvailability}
          onChange={(e) => setSelectedAvailability(e.target.value as AvailabilityStatus | 'all')}
          className="input-luxury py-2 text-xs"
        >
          <option value="all">{t.catalogue.all}</option>
          <option value="in-stock">{t.catalogue.inStock}</option>
          <option value="low-stock">{t.catalogue.lowStock}</option>
          <option value="out-of-stock">{t.catalogue.outOfStock}</option>
        </select>
      </div>

      <button
        type="button"
        onClick={clearAllFilters}
        className="text-xs uppercase tracking-editorial text-stone hover:text-charcoal underline underline-offset-4"
      >
        {t.catalogue.clearAll}
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Header */}
      <div className="border-b border-champagne/50 pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-[10px] uppercase tracking-editorial text-gold mb-2">
            {mode === 'made-to-order'
              ? t.home.mtoEyebrow
              : mode === 'ready-to-ship'
                ? t.home.rtsEyebrow
                : 'MANOV · VIENNA'}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-light text-charcoal">
            {pageTitle}
          </h1>
        </div>

        {mode === 'made-to-order' && (
          <Link to="/design-your-ring" className="btn-primary gap-2 shrink-0">
            {t.nav.designYourRing}
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Made to Order Banner if mode === made-to-order */}
      {mode === 'made-to-order' && (
        <div className="bg-charcoal text-ivory p-8 sm:p-10 mb-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[10px] uppercase tracking-editorial text-champagne mb-2">
              {t.configurator.eyebrow}
            </p>
            <h2 className="font-serif text-3xl mb-2">{t.home.mtoCopy}</h2>
            <p className="text-xs text-ivory/75 leading-relaxed">
              {language === 'de'
                ? 'Nutzen Sie unseren interaktiven Verlobungsring-Konfigurator für Live-Preise oder stöbern Sie unten in den Kollektionsvorlagen.'
                : 'Use our interactive engagement ring configurator for live pricing and visualisation, or explore inspiration pieces below.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/design-your-ring" className="btn-gold">
              {t.nav.designYourRing}
            </Link>
            <Link to="/bespoke" className="btn-secondary border-ivory text-ivory hover:bg-ivory hover:text-charcoal">
              {t.nav.bespoke}
            </Link>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 border border-champagne px-4 py-2 text-xs uppercase tracking-editorial"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {t.catalogue.filters}
          </button>
          <span className="text-xs text-stone">
            {filteredProducts.length} {t.catalogue.itemsFound}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="sort-select" className="text-[11px] uppercase tracking-editorial text-stone">
            {t.catalogue.sortBy}
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="bg-white border border-champagne px-3 py-1.5 text-xs text-charcoal focus:outline-none focus:border-charcoal"
          >
            <option value="featured">{t.catalogue.sortFeatured}</option>
            <option value="price-asc">{t.catalogue.sortPriceAsc}</option>
            <option value="price-desc">{t.catalogue.sortPriceDesc}</option>
            <option value="newest">{t.catalogue.sortNewest}</option>
          </select>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1.5 bg-white border border-champagne px-3 py-1 text-xs text-charcoal hover:border-charcoal"
            >
              <span>{chip.label}</span>
              <X className="w-3 h-3 text-stone" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs text-stone hover:text-charcoal underline ml-2"
          >
            {t.catalogue.clearAll}
          </button>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-12 gap-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">{FilterPanel}</aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-champagne/50 p-12 text-center">
              <p className="font-serif text-2xl text-charcoal mb-2">{t.catalogue.noResults}</p>
              <button type="button" onClick={clearAllFilters} className="btn-secondary mt-4">
                {t.catalogue.clearAll}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-12">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-charcoal/45"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-ivory h-full p-6 overflow-y-auto z-10">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-champagne">
              <span className="font-serif text-xl">{t.catalogue.filters}</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="btn-primary w-full mt-8"
            >
              {language === 'de'
                ? `${filteredProducts.length} Ergebnisse anzeigen`
                : `Show ${filteredProducts.length} Pieces`}
            </button>
          </div>
        </div>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
