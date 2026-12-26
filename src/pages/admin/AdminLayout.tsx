import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Euro,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Sliders,
  Sparkles,
  Warehouse,
  X,
} from 'lucide-react';
import { useStore } from '../../stores/useStore';
import { translations } from '../../i18n/translations';

export const AdminLayout: React.FC = () => {
  const { language, setLanguage } = useStore();
  const t = translations[language].admin;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/admin', label: t.overview, icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: t.products, icon: Package },
    { to: '/admin/inventory', label: t.inventory, icon: Warehouse },
    { to: '/admin/configurator', label: t.configurator, icon: Sliders },
    { to: '/admin/pricing', label: t.pricing, icon: Euro },
    { to: '/admin/orders', label: t.orders, icon: ShoppingBag },
    { to: '/admin/appointments', label: t.appointments, icon: Calendar },
    { to: '/admin/bespoke-requests', label: t.bespoke, icon: Sparkles },
    { to: '/admin/settings', label: t.settings, icon: Settings },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div className="px-6 py-6 border-b border-ivory/15">
          <Link to="/" className="font-serif text-2xl tracking-[0.24em] text-ivory block">
            MANOV
          </Link>
          <span className="text-[10px] uppercase tracking-editorial text-champagne">
            Merchant Portal · Demo
          </span>
        </div>

        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 text-xs transition-colors ${
                  isActive
                    ? 'bg-ivory/15 text-ivory font-medium border-l-2 border-champagne'
                    : 'text-ivory/70 hover:text-ivory hover:bg-ivory/5'
                }`
              }
            >
              <item.icon className="w-4 h-4 stroke-[1.5]" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-ivory/15 space-y-3">
        <div className="flex items-center justify-between px-2">
          <span className="text-[10px] uppercase tracking-editorial text-ivory/60">Language</span>
          <div className="inline-flex border border-ivory/25 text-[10px]">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2 py-0.5 ${language === 'en' ? 'bg-ivory text-charcoal' : 'text-ivory/70'}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('de')}
              className={`px-2 py-0.5 ${language === 'de' ? 'bg-ivory text-charcoal' : 'text-ivory/70'}`}
            >
              DE
            </button>
          </div>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 text-xs text-champagne hover:text-ivory transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t.backToStore}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-charcoal flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-charcoal text-ivory shrink-0 sticky top-0 h-screen overflow-y-auto">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-charcoal/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 bg-charcoal text-ivory h-full z-10 overflow-y-auto">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 text-ivory/80"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-champagne/60 px-4 sm:px-8 py-4 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 text-charcoal"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-serif text-xl sm:text-2xl text-charcoal">{t.title}</h1>
          </div>
          <span className="text-[10px] uppercase tracking-editorial bg-ivory border border-champagne px-3 py-1.5 text-stone hidden sm:inline-block">
            {t.demoBadge}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
