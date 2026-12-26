import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Compass, Gem, Sparkles } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { translations } from '../i18n/translations';
import { IMAGE_PATHS } from '../data/seedData';
import { ProductCard } from '../components/jewellery/ProductCard';
import { QuickViewModal } from '../components/jewellery/QuickViewModal';
import { usePageMeta } from '../utils/formatters';
import type { Product } from '../types';

export const HomePage: React.FC = () => {
  const { language, products } = useStore();
  const t = translations[language];
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  usePageMeta(
    language === 'de' ? 'Feinschmuck & Lab-Grown Diamanten' : 'Fine Lab-Grown Diamond Jewellery',
    'MANOV Vienna unofficial luxury jewellery e-commerce prototype.'
  );

  const featuredProducts = products.filter((p) => p.featured).slice(0, 8);

  const categories = [
    {
      slug: 'engagement-rings',
      label: t.nav.engagementRings,
      image: IMAGE_PATHS.ringSolitaireYg,
    },
    {
      slug: 'earrings',
      label: t.nav.earrings,
      image: IMAGE_PATHS.earringsStuds,
    },
    {
      slug: 'necklaces',
      label: t.nav.necklaces,
      image: IMAGE_PATHS.necklacePendant,
    },
    {
      slug: 'bracelets',
      label: t.nav.bracelets,
      image: IMAGE_PATHS.braceletBangleRg,
    },
    {
      slug: 'tennis-jewellery',
      label: t.nav.tennisJewellery,
      image: IMAGE_PATHS.tennisBraceletWg,
    },
  ];

  return (
    <div>
      {/* 1. Cinematic Editorial Hero */}
      <section className="relative min-h-[78vh] lg:min-h-[84vh] flex items-center bg-[#EFEAE0] overflow-hidden">
        <img
          src={IMAGE_PATHS.heroEditorial}
          alt="MANOV 18K Yellow Gold Oval Solitaire Engagement Ring on Travertine"
          className="absolute inset-0 w-full h-full object-cover object-right sm:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#F8F5EF]/95 via-[#F8F5EF]/70 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-xl">
            <p className="text-[11px] uppercase tracking-[0.26em] text-gold mb-5">
              {t.home.heroEyebrow}
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-light text-charcoal leading-[1.05] tracking-tight mb-6">
              {t.home.heroHeadline}
            </h1>
            <p className="text-sm sm:text-base text-stone leading-relaxed max-w-md mb-10">
              {t.home.heroSubcopy}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/design-your-ring" className="btn-primary gap-2">
                {t.home.ctaDesign}
                <ArrowRight className="w-4 h-4 stroke-[1.5]" />
              </Link>
              <Link to="/collections" className="btn-secondary">
                {t.home.ctaExplore}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Two Shopping Experiences */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-[11px] uppercase tracking-editorial text-gold mb-3">
            {t.brand.name} · {t.brand.city}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-light text-charcoal">
            {t.home.dualTitle}
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Ready to Ship */}
          <Link
            to="/ready-to-ship"
            className="group relative bg-white border border-champagne/50 overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/10] overflow-hidden bg-[#F4F0E8]">
              <img
                src={IMAGE_PATHS.tennisBraceletWg}
                alt={t.home.rtsTitle}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-600 group-hover:scale-105"
              />
            </div>
            <div className="p-8 sm:p-10 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-editorial text-gold mb-2">
                  {t.home.rtsEyebrow}
                </p>
                <h3 className="font-serif text-3xl text-charcoal mb-3">{t.home.rtsTitle}</h3>
                <p className="text-sm text-stone leading-relaxed mb-6">{t.home.rtsCopy}</p>
              </div>
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-charcoal group-hover:text-gold transition-colors">
                {t.home.rtsCta}
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>

          {/* Made to Order */}
          <Link
            to="/design-your-ring"
            className="group relative bg-white border border-champagne/50 overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/10] overflow-hidden bg-[#F4F0E8]">
              <img
                src={IMAGE_PATHS.ringOvalRg}
                alt={t.home.mtoTitle}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-600 group-hover:scale-105"
              />
            </div>
            <div className="p-8 sm:p-10 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-editorial text-gold mb-2">
                  {t.home.mtoEyebrow}
                </p>
                <h3 className="font-serif text-3xl text-charcoal mb-3">{t.home.mtoTitle}</h3>
                <p className="text-sm text-stone leading-relaxed mb-6">{t.home.mtoCopy}</p>
              </div>
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-charcoal group-hover:text-gold transition-colors">
                {t.home.mtoCta}
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 3. Shop by Category */}
      <section className="bg-linen/55 border-y border-champagne/40 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-charcoal">
              {t.home.shopByCategory}
            </h2>
            <Link
              to="/collections"
              className="hidden sm:inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-stone hover:text-charcoal"
            >
              {t.home.viewAll}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/collections/${cat.slug}`}
                className="group block text-center"
              >
                <div className="aspect-square bg-white border border-champagne/40 overflow-hidden mb-3">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-600 group-hover:scale-105"
                  />
                </div>
                <p className="font-serif text-lg text-charcoal group-hover:text-gold transition-colors">
                  {cat.label}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-charcoal">
              {t.home.featuredTitle}
            </h2>
            <p className="text-sm text-stone mt-2">{t.home.featuredSubtitle}</p>
          </div>
          <Link
            to="/ready-to-ship"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-charcoal hover:text-gold"
          >
            {t.home.viewAll}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      </section>

      {/* 5. Design Your Engagement Ring (3-Step Atelier) */}
      <section className="bg-charcoal text-ivory py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-[11px] uppercase tracking-editorial text-champagne mb-3">
              {t.home.ringProcessEyebrow}
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-light">
              {t.home.ringProcessTitle}
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {[
              { icon: Compass, title: t.home.step1Title, copy: t.home.step1Copy },
              { icon: Gem, title: t.home.step2Title, copy: t.home.step2Copy },
              { icon: Sparkles, title: t.home.step3Title, copy: t.home.step3Copy },
            ].map((step) => (
              <div key={step.title} className="border-t border-champagne/35 pt-6">
                <step.icon className="w-5 h-5 text-champagne stroke-[1.25] mb-4" />
                <h3 className="font-serif text-2xl text-ivory mb-3">{step.title}</h3>
                <p className="text-sm text-ivory/70 leading-relaxed">{step.copy}</p>
              </div>
            ))}
          </div>

          <Link to="/design-your-ring" className="btn-gold gap-2">
            {t.home.ctaDesign}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 6. Lab-Grown Diamond Education */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <p className="text-[11px] uppercase tracking-editorial text-gold mb-3">
              {t.home.educationEyebrow}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-charcoal mb-5">
              {t.home.educationTitle}
            </h2>
            <p className="text-sm text-stone leading-relaxed">{t.home.educationBody}</p>
          </div>
          <div className="lg:col-span-7 grid sm:grid-cols-3 gap-6">
            {[
              { title: t.home.educationPoint1Title, body: t.home.educationPoint1Body },
              { title: t.home.educationPoint2Title, body: t.home.educationPoint2Body },
              { title: t.home.educationPoint3Title, body: t.home.educationPoint3Body },
            ].map((pt, i) => (
              <div key={i} className="bg-white border border-champagne/50 p-6">
                <span className="font-serif text-2xl text-gold">0{i + 1}</span>
                <h3 className="font-serif text-xl text-charcoal mt-3 mb-2">{pt.title}</h3>
                <p className="text-xs text-stone leading-relaxed">{pt.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Bespoke Craftsmanship */}
      <section className="bg-linen/55 border-y border-champagne/40 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="overflow-hidden border border-champagne/50 bg-white">
            <img
              src={IMAGE_PATHS.editorialBespoke}
              alt="Bespoke ring sketch and loose diamonds"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:pl-6">
            <p className="text-[11px] uppercase tracking-editorial text-gold mb-3">
              {t.home.bespokeEyebrow}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-charcoal mb-5">
              {t.home.bespokeTitle}
            </h2>
            <p className="text-sm text-stone leading-relaxed mb-8">{t.home.bespokeBody}</p>
            <Link to="/bespoke" className="btn-primary gap-2">
              {t.home.bespokeCta}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Vienna Boutique */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1">
            <p className="text-[11px] uppercase tracking-editorial text-gold mb-3">
              {t.home.boutiqueEyebrow}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-charcoal mb-5">
              {t.home.boutiqueTitle}
            </h2>
            <p className="text-sm text-stone leading-relaxed mb-8">{t.home.boutiqueBody}</p>
            <Link to="/appointments" className="btn-secondary gap-2">
              <Calendar className="w-4 h-4 stroke-[1.5]" />
              {t.home.boutiqueCta}
            </Link>
          </div>
          <div className="order-1 lg:order-2 overflow-hidden border border-champagne/50 bg-white">
            <img
              src={IMAGE_PATHS.editorialAtelier}
              alt="Vienna Boutique Kohlmarkt Consultation Tray"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
