import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Shield } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { translations } from '../i18n/translations';
import { formatEurCents } from '../features/pricing/pricingEngine';
import { usePageMeta } from '../utils/formatters';

export const OrderConfirmationPage: React.FC = () => {
  const { language, orders, lastOrderId } = useStore();
  const t = translations[language].checkout;

  usePageMeta(t.confirmedTitle, 'MANOV demonstration order confirmation.');

  const order = orders.find((o) => o.id === lastOrderId) ?? orders[0];

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <Link to="/" className="btn-primary">
          MANOV Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <div className="bg-white border border-champagne p-8 sm:p-12 text-center">
        <CheckCircle2 className="w-10 h-10 text-gold mx-auto stroke-[1.25] mb-5" />
        <p className="text-[10px] uppercase tracking-editorial text-gold mb-2">
          {t.orderNumber}: {order.orderNumber}
        </p>
        <h1 className="font-serif text-4xl font-light text-charcoal mb-4">{t.confirmedTitle}</h1>
        <p className="text-sm text-stone leading-relaxed max-w-lg mx-auto mb-8">
          {t.confirmedCopy}
        </p>

        <div className="text-left bg-ivory border border-champagne/60 p-6 mb-8 text-xs space-y-3">
          <div className="flex justify-between">
            <span className="text-stone">{language === 'de' ? 'Kunde' : 'Client'}</span>
            <span className="text-charcoal font-medium">
              {order.customer.firstName} {order.customer.lastName}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone">{language === 'de' ? 'Bestelltyp' : 'Order Type'}</span>
            <span className="text-charcoal capitalize">{order.orderType}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone">{language === 'de' ? 'Gesamtbetrag' : 'Total'}</span>
            <span className="text-charcoal font-medium">
              {formatEurCents(order.totalCents, language)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/admin/orders" className="btn-primary gap-2">
            <Shield className="w-4 h-4" />
            {language === 'de' ? 'Im Admin-Dashboard ansehen' : 'View in Admin Dashboard'}
          </Link>
          <Link to="/collections" className="btn-secondary">
            {translations[language].cart.continueShopping}
          </Link>
        </div>
      </div>
    </div>
  );
};
