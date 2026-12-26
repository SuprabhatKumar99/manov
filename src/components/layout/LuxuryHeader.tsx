import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, X, ChevronDown, Shield } from 'lucide-react';
import { useStore } from '../../stores/useStore';
import { translations } from '../../i18n/translations';
import { IMAGE_PATHS } from '../../data/seedData';

export const LuxuryHeader: React.FC = () => {
  const { language, setLanguage, cart, wishlist, siteSettings } = useStore();
  const t = translations[language];
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/collections?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-sm border-b border-champagne/50">
      {/* Announcement Bar */}
      <div className="bg-charcoal text-ivory text-[11px] tracking-editorial uppercase py-2 px-4 text-center flex items-center justify-center gap-3">
        <span className="truncate">
          {language === 'de' ? siteSettings.announcementDe : siteSettings.announcementEn}
        </span>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-20 grid grid-cols-3 items-center">
          {/* Left Nav (Desktop) / Menu Toggle (Mobile) */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-charcoal hover:text-gold transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5 stroke-[1.5]" />
            </button>

            <nav className="hidden lg:flex items-center gap-6 text-[11px] uppercase tracking-editorial text-charcoal">
              <Link
                to="/collections/engagement-rings"
                className="hover:text-gold transition-colors whitespace-nowrap"
              >
                {t.nav.engagementRings}
              </Link>
              <div
                className="relative"
                onMouseEnter={() => setMegaMenuOpen(true)}
                onMouseLeave={() => setMegaMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setMegaMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 hover:text-gold transition-colors whitespace-nowrap py-2"
                  aria-expanded={megaMenuOpen}
                >
                  {t.nav.jewellery}
                  <ChevronDown className="w-3.5 h-3.5 stroke-[1.5]" />
                </button>
              </div>
              <Link
                to="/ready-to-ship"
                className="hover:text-gold transition-colors whitespace-nowrap"
              >
                {t.nav.readyToShip}
              </Link>
              <Link
                to="/design-your-ring"
                className="text-gold font-medium hover:text-charcoal transition-colors whitespace-nowrap"
              >
                {t.nav.designYourRing}
              </Link>
            </nav>
          </div>

          {/* Centred Wordmark */}
          <div className="flex flex-col items-center justify-center">
            <Link
              to="/"
              className="font-serif text-2xl sm:text-3xl tracking-[0.28em] text-charcoal font-light leading-none"
            >
              MANOV
            </Link>
            <span className="text-[9px] uppercase tracking-[0.3em] text-stone mt-1">
              {t.brand.city}
            </span>
          </div>

          {/* Right Nav & Utilities */}
          <div className="flex items-center justify-end gap-3 sm:gap-5">
            <nav className="hidden xl:flex items-center gap-6 text-[11px] uppercase tracking-editorial text-charcoal mr-2">
              <Link to="/bespoke" className="hover:text-gold transition-colors whitespace-nowrap">
                {t.nav.bespoke}
              </Link>
              <Link to="/about" className="hover:text-gold transition-colors whitespace-nowrap">
                {t.nav.ourStory}
              </Link>
            </nav>

            {/* Language Switcher */}
            <div
              className="hidden sm:inline-flex items-center border border-champagne/70 text-[10px] tracking-editorial"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 transition-colors ${
                  language === 'en' ? 'bg-charcoal text-ivory' : 'text-stone hover:text-charcoal'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('de')}
                className={`px-2 py-1 transition-colors ${
                  language === 'de' ? 'bg-charcoal text-ivory' : 'text-stone hover:text-charcoal'
                }`}
              >
                DE
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="p-1.5 text-charcoal hover:text-gold transition-colors"
              aria-label="Search"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.5]" />
            </button>

            <Link
              to="/wishlist"
              className="relative p-1.5 text-charcoal hover:text-gold transition-colors"
              aria-label={t.nav.wishlist}
            >
              <Heart className="w-[18px] h-[18px] stroke-[1.5]" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-gold text-white text-[9px] flex items-center justify-center rounded-full">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative p-1.5 text-charcoal hover:text-gold transition-colors"
              aria-label={t.nav.bag}
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-charcoal text-ivory text-[9px] flex items-center justify-center rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Desktop Mega Menu */}
      {megaMenuOpen && (
        <div
          onMouseEnter={() => setMegaMenuOpen(true)}
          onMouseLeave={() => setMegaMenuOpen(false)}
          className="hidden lg:block absolute left-0 right-0 bg-ivory border-b border-champagne/60 shadow-sm"
        >
          <div className="max-w-7xl mx-auto px-8 py-10 grid grid-cols-4 gap-10">
            <div>
              <p className="text-[10px] uppercase tracking-editorial text-stone mb-4">
                {t.nav.allCollections}
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    to="/collections/engagement-rings"
                    onClick={() => setMegaMenuOpen(false)}
                    className="hover:text-gold transition-colors"
                  >
                    {t.nav.engagementRings}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/collections/earrings"
                    onClick={() => setMegaMenuOpen(false)}
                    className="hover:text-gold transition-colors"
                  >
                    {t.nav.earrings}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/collections/necklaces"
                    onClick={() => setMegaMenuOpen(false)}
                    className="hover:text-gold transition-colors"
                  >
                    {t.nav.necklaces}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/collections/bracelets"
                    onClick={() => setMegaMenuOpen(false)}
                    className="hover:text-gold transition-colors"
                  >
                    {t.nav.bracelets}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/collections/tennis-jewellery"
                    onClick={() => setMegaMenuOpen(false)}
                    className="hover:text-gold transition-colors"
                  >
                    {t.nav.tennisJewellery}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-editorial text-stone mb-4">
                {language === 'de' ? 'Einkaufserlebnis' : 'Shopping Experiences'}
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    to="/ready-to-ship"
                    onClick={() => setMegaMenuOpen(false)}
                    className="hover:text-gold transition-colors"
                  >
                    {t.nav.readyToShip}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/made-to-order"
                    onClick={() => setMegaMenuOpen(false)}
                    className="hover:text-gold transition-colors"
                  >
                    {t.nav.madeToOrder}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/design-your-ring"
                    onClick={() => setMegaMenuOpen(false)}
                    className="text-gold hover:text-charcoal transition-colors"
                  >
                    {t.nav.designYourRing}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/bespoke"
                    onClick={() => setMegaMenuOpen(false)}
                    className="hover:text-gold transition-colors"
                  >
                    {t.nav.bespoke}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-editorial text-stone mb-4">
                {t.nav.appointments}
              </p>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    to="/appointments"
                    onClick={() => setMegaMenuOpen(false)}
                    className="hover:text-gold transition-colors"
                  >
                    {t.home.boutiqueCta}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    onClick={() => setMegaMenuOpen(false)}
                    className="hover:text-gold transition-colors"
                  >
                    {t.nav.ourStory}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    onClick={() => setMegaMenuOpen(false)}
                    className="hover:text-gold transition-colors"
                  >
                    {t.nav.contact}
                  </Link>
                </li>
              </ul>
            </div>

            <Link
              to="/design-your-ring"
              onClick={() => setMegaMenuOpen(false)}
              className="group block overflow-hidden border border-champagne/50 bg-white"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={IMAGE_PATHS.editorialAtelier}
                  alt="MANOV Vienna Atelier"
                  className="w-full h-full object-cover transition-transform duration-600 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <p className="font-serif text-lg text-charcoal">{t.nav.designYourRing}</p>
                <p className="text-xs text-stone mt-1">
                  {language === 'de'
                    ? 'Individuelle Konfiguration mit Live-Preis'
                    : 'Interactive configuration with live EUR pricing'}
                </p>
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* Search Drawer */}
      {searchOpen && (
        <div className="border-t border-champagne/50 bg-white px-4 py-4">
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex items-center gap-3">
            <Search className="w-4 h-4 text-stone shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full bg-transparent text-sm text-charcoal focus:outline-none py-1"
              autoFocus
            />
            <button type="submit" className="btn-primary py-2 px-4 text-[10px]">
              {language === 'de' ? 'Suchen' : 'Search'}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-1 text-stone hover:text-charcoal"
              aria-label="Close search"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-charcoal/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-ivory h-full flex flex-col justify-between p-6 overflow-y-auto z-10">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-champagne/60">
                <span className="font-serif text-2xl tracking-[0.24em]">MANOV</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-charcoal"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="py-6 space-y-4 text-sm">
                {[
                  { to: '/design-your-ring', label: t.nav.designYourRing, accent: true },
                  { to: '/ready-to-ship', label: t.nav.readyToShip },
                  { to: '/made-to-order', label: t.nav.madeToOrder },
                  { to: '/collections/engagement-rings', label: t.nav.engagementRings },
                  { to: '/collections/earrings', label: t.nav.earrings },
                  { to: '/collections/necklaces', label: t.nav.necklaces },
                  { to: '/collections/bracelets', label: t.nav.bracelets },
                  { to: '/collections/tennis-jewellery', label: t.nav.tennisJewellery },
                  { to: '/bespoke', label: t.nav.bespoke },
                  { to: '/appointments', label: t.nav.appointments },
                  { to: '/about', label: t.nav.ourStory },
                  { to: '/contact', label: t.nav.contact },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block py-1.5 uppercase tracking-editorial text-xs ${
                      item.accent ? 'text-gold font-medium' : 'text-charcoal'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-champagne/60 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-editorial text-stone">
                  {language === 'de' ? 'Sprache' : 'Language'}
                </span>
                <div className="inline-flex border border-champagne/80 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`px-3 py-1 ${language === 'en' ? 'bg-charcoal text-ivory' : ''}`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('de')}
                    className={`px-3 py-1 ${language === 'de' ? 'bg-charcoal text-ivory' : ''}`}
                  >
                    DE
                  </button>
                </div>
              </div>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 text-xs text-stone hover:text-charcoal"
              >
                <Shield className="w-3.5 h-3.5" />
                {t.nav.adminDemo}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
