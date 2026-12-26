import React from 'react';
import { useStore } from '../../stores/useStore';
import { formatDateVienna, usePageMeta } from '../../utils/formatters';
import type { BespokeStatus } from '../../types';

export const AdminBespokePage: React.FC = () => {
  const { language, bespokeRequests, updateBespokeRequest } = useStore();
  usePageMeta('Admin Bespoke Requests', 'Inspect bespoke jewellery enquiries and reference images.');

  const statuses: BespokeStatus[] = ['new', 'reviewing', 'quoted', 'in-design', 'completed'];

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl text-charcoal">
        {language === 'de' ? 'Maßanfertigungen' : 'Bespoke Jewellery Requests'} (
        {bespokeRequests.length})
      </h2>

      <div className="space-y-5">
        {bespokeRequests.map((req) => (
          <div key={req.id} className="bg-white border border-champagne/60 p-6 space-y-4 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-champagne/40 pb-4">
              <div>
                <p className="font-serif text-2xl text-charcoal">
                  {req.referenceCode} · {req.customerName}
                </p>
                <p className="text-stone mt-0.5">
                  {req.email} {req.phone ? `· ${req.phone}` : ''} ·{' '}
                  {formatDateVienna(req.createdAt, language)}
                </p>
              </div>
              <select
                value={req.status}
                onChange={(e) =>
                  updateBespokeRequest(req.id, e.target.value as BespokeStatus, req.internalNotes)
                }
                className="bg-ivory border border-champagne px-3 py-1.5 text-xs"
              >
                {statuses.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 bg-ivory/70 p-3.5">
              <div>
                <span className="text-stone block">Type & Metal</span>
                <span className="font-medium text-charcoal">
                  {req.jewelleryType} · {req.preferredMetal}
                </span>
              </div>
              <div>
                <span className="text-stone block">Budget</span>
                <span className="font-medium text-charcoal">{req.estimatedBudgetEur}</span>
              </div>
              <div>
                <span className="text-stone block">Target Date</span>
                <span className="font-medium text-charcoal">
                  {req.desiredCompletionDate || 'Flexible'}
                </span>
              </div>
            </div>

            <div>
              <p className="font-medium text-charcoal mb-1">Client Brief</p>
              <p className="text-stone leading-relaxed">{req.description}</p>
              {req.diamondPreferences && (
                <p className="text-stone mt-1">
                  <strong className="text-charcoal">Diamond Preferences:</strong>{' '}
                  {req.diamondPreferences}
                </p>
              )}
            </div>

            {req.referenceImages.length > 0 && (
              <div>
                <p className="font-medium text-charcoal mb-2">
                  Uploaded Reference Images ({req.referenceImages.length})
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {req.referenceImages.map((img) => (
                    <a
                      key={img.id}
                      href={img.dataUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block border border-champagne p-1 bg-ivory"
                    >
                      <img
                        src={img.dataUrl}
                        alt={img.name}
                        className="w-full aspect-square object-cover"
                      />
                      <p className="text-[10px] text-stone truncate mt-1">{img.name}</p>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="label-luxury">Internal Atelier Notes</label>
              <textarea
                rows={2}
                value={req.internalNotes}
                onChange={(e) => updateBespokeRequest(req.id, req.status, e.target.value)}
                placeholder="Add CAD notes, stone sourcing updates..."
                className="input-luxury text-xs"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
