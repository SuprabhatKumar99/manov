import React from 'react';
import { useStore } from '../../stores/useStore';
import { formatEurCents } from '../../features/pricing/pricingEngine';
import { formatDateVienna, usePageMeta } from '../../utils/formatters';
import type { OrderStatus } from '../../types';

export const AdminOrdersPage: React.FC = () => {
  const { language, orders, updateOrderStatus } = useStore();
  usePageMeta('Admin Orders', 'Manage demonstration ready-to-ship and made-to-order orders.');

  const statuses: OrderStatus[] = [
    'confirmed',
    'in-production',
    'quality-check',
    'dispatched',
    'delivered',
    'cancelled',
  ];

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl text-charcoal">
        {language === 'de' ? 'Bestellungen' : 'Order Management'} ({orders.length})
      </h2>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="bg-white border border-champagne/60 p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-champagne/40 pb-4">
              <div>
                <div className="flex items-center gap-3">
                  <p className="font-serif text-2xl text-charcoal">{order.orderNumber}</p>
                  <span className="text-[10px] uppercase tracking-editorial bg-ivory border border-champagne px-2.5 py-0.5 text-stone">
                    {order.orderType}
                  </span>
                </div>
                <p className="text-xs text-stone mt-1">
                  {order.customer.firstName} {order.customer.lastName} · {order.customer.email} ·{' '}
                  {order.customer.postalCode} {order.customer.city} ({order.customer.country})
                </p>
                <p className="text-[11px] text-stone mt-0.5">
                  {formatDateVienna(order.createdAt, language)} · {order.deliveryMethod}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <p className="font-serif text-2xl text-charcoal">
                  {formatEurCents(order.totalCents, language)}
                </p>
                <select
                  value={order.status}
                  onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                  className="bg-ivory border border-champagne px-3 py-1.5 text-xs"
                  aria-label={`Order status for ${order.orderNumber}`}
                >
                  {statuses.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              {order.items.map((item) => (
                <div key={item.id} className="bg-ivory/60 p-3 flex justify-between gap-4">
                  {item.kind === 'ready-to-ship' ? (
                    <div>
                      <p className="font-medium text-charcoal">
                        {item.name[language]} × {item.quantity}
                      </p>
                      <p className="text-stone">
                        Ready to Ship · {item.goldPurity} {item.metalColour} · Size {item.size}
                        {item.engraving ? ` · Engraving: "${item.engraving}"` : ''}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-medium text-charcoal">
                        Custom Ring: {item.configuration.settingId} ·{' '}
                        {item.configuration.carat.toFixed(2)} ct {item.configuration.shapeId}
                      </p>
                      <p className="text-stone">
                        {item.configuration.metalId} · {item.configuration.colour} /{' '}
                        {item.configuration.clarity}
                        {item.configuration.cut ? ` / ${item.configuration.cut}` : ''} · EU{' '}
                        {item.configuration.ringSizeEu}
                        {item.configuration.engraving
                          ? ` · Engraving: "${item.configuration.engraving}"`
                          : ''}
                      </p>
                    </div>
                  )}
                  <span className="font-medium shrink-0">
                    {formatEurCents(item.unitPriceCents * item.quantity, language)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
