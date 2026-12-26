import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Calendar, Euro, Package, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore } from '../../stores/useStore';
import { formatEurCents } from '../../features/pricing/pricingEngine';
import { usePageMeta } from '../../utils/formatters';

export const AdminOverviewPage: React.FC = () => {
  const { language, products, orders, appointments, bespokeRequests } = useStore();
  usePageMeta('Admin Overview', 'MANOV Vienna demonstration administration dashboard.');

  const totalRevenueCents = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalCents, 0);
  const totalInventoryUnits = products.reduce((sum, p) => sum + p.inventoryQty, 0);
  const lowStockProducts = products.filter((p) => p.inventoryQty <= 2);
  const mtoOrderCount = orders.filter(
    (o) => o.orderType === 'made-to-order' || o.orderType === 'mixed'
  ).length;
  const activeAppointments = appointments.filter((a) => a.status !== 'cancelled');

  const kpis = [
    {
      label: language === 'de' ? 'Demo-Umsatz' : 'Demo Revenue',
      value: formatEurCents(totalRevenueCents, language),
      icon: Euro,
      to: '/admin/orders',
    },
    {
      label: language === 'de' ? 'Bestellungen' : 'Total Orders',
      value: `${orders.length} (${mtoOrderCount} MTO)`,
      icon: ShoppingBag,
      to: '/admin/orders',
    },
    {
      label: language === 'de' ? 'Sofort-Lagerbestand' : 'Ready-to-Ship Units',
      value: `${totalInventoryUnits} (${products.length} SKUs)`,
      icon: Package,
      to: '/admin/inventory',
    },
    {
      label: language === 'de' ? 'Boutique-Termine' : 'Boutique Appointments',
      value: String(activeAppointments.length),
      icon: Calendar,
      to: '/admin/appointments',
    },
    {
      label: language === 'de' ? 'Maßanfertigungen' : 'Bespoke Enquiries',
      value: String(bespokeRequests.length),
      icon: Sparkles,
      to: '/admin/bespoke-requests',
    },
    {
      label: language === 'de' ? 'Niedriger Bestand' : 'Low / Out of Stock',
      value: String(lowStockProducts.length),
      icon: AlertTriangle,
      to: '/admin/inventory',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            to={kpi.to}
            className="bg-white border border-champagne/60 p-6 hover:border-charcoal transition-colors block"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase tracking-editorial text-stone">
                {kpi.label}
              </span>
              <kpi.icon className="w-4 h-4 text-gold stroke-[1.5]" />
            </div>
            <p className="font-serif text-3xl text-charcoal">{kpi.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <section className="bg-white border border-champagne/60 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl">
              {language === 'de' ? 'Aktuelle Bestellungen' : 'Recent Orders'}
            </h2>
            <Link to="/admin/orders" className="text-xs text-gold hover:text-charcoal">
              {language === 'de' ? 'Alle ansehen' : 'View all'} →
            </Link>
          </div>
          <div className="divide-y divide-champagne/40 text-xs">
            {orders.slice(0, 5).map((order) => (
              <div key={order.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-charcoal">{order.orderNumber}</p>
                  <p className="text-stone">
                    {order.customer.firstName} {order.customer.lastName} · {order.orderType}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatEurCents(order.totalCents, language)}</p>
                  <p className="text-[10px] uppercase tracking-editorial text-gold">
                    {order.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Low Stock Alert */}
        <section className="bg-white border border-champagne/60 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl">
              {language === 'de' ? 'Niedriger Lagerbestand' : 'Low-Stock Attention'}
            </h2>
            <Link to="/admin/inventory" className="text-xs text-gold hover:text-charcoal">
              {language === 'de' ? 'Bestand verwalten' : 'Manage inventory'} →
            </Link>
          </div>
          <div className="divide-y divide-champagne/40 text-xs">
            {lowStockProducts.slice(0, 6).map((p) => (
              <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={p.images[0]} alt="" className="w-9 h-9 object-cover bg-ivory shrink-0" />
                  <span className="truncate text-charcoal">{p.name[language]}</span>
                </div>
                <span
                  className={`px-2 py-0.5 text-[10px] uppercase tracking-editorial shrink-0 ${
                    p.inventoryQty === 0
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {p.inventoryQty} left
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
