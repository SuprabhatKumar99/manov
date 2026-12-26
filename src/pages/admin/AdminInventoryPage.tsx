import React, { useState } from 'react';
import { useStore } from '../../stores/useStore';
import { usePageMeta } from '../../utils/formatters';

export const AdminInventoryPage: React.FC = () => {
  const { language, products, updateProduct } = useStore();
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');
  usePageMeta('Admin Inventory', 'Manage ready-to-ship stock levels.');

  const visible = products.filter((p) => {
    if (filter === 'low') return p.inventoryQty > 0 && p.inventoryQty <= 2;
    if (filter === 'out') return p.inventoryQty === 0;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-serif text-3xl text-charcoal">
          {language === 'de' ? 'Lagerbestandsverwaltung' : 'Ready-to-Ship Inventory'}
        </h2>
        <div className="inline-flex border border-champagne bg-white text-xs">
          {(
            [
              ['all', 'All'],
              ['low', 'Low Stock (≤2)'],
              ['out', 'Out of Stock'],
            ] as const
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`px-3.5 py-2 ${filter === k ? 'bg-charcoal text-ivory' : 'text-stone'}`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-champagne/60 divide-y divide-champagne/40">
        {visible.map((p) => (
          <div key={p.id} className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <img src={p.images[0]} alt="" className="w-10 h-10 object-cover bg-ivory" />
              <div>
                <p className="font-medium text-charcoal">{p.name[language]}</p>
                <p className="text-stone capitalize">{p.availability}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-stone">Qty:</label>
              <input
                type="number"
                min={0}
                max={99}
                value={p.inventoryQty}
                onChange={(e) =>
                  updateProduct(p.id, { inventoryQty: Math.max(0, Number(e.target.value)) })
                }
                className="w-20 border border-champagne px-2.5 py-1.5 text-center bg-ivory"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
