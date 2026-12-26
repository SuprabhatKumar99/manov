import React, { useState } from 'react';
import { useStore } from '../../stores/useStore';
import { usePageMeta } from '../../utils/formatters';
import type { AppointmentStatus } from '../../types';

export const AdminAppointmentsPage: React.FC = () => {
  const { language, appointments, siteSettings, updateAppointmentStatus, updateSiteSettings } =
    useStore();
  const [newSlot, setNewSlot] = useState('');
  usePageMeta('Admin Appointments', 'Manage Vienna boutique appointments and slot availability.');

  const addSlot = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newSlot.trim();
    if (!/^\d{2}:\d{2}$/.test(cleaned)) return;
    if (!siteSettings.availableTimeSlots.includes(cleaned)) {
      updateSiteSettings({
        availableTimeSlots: [...siteSettings.availableTimeSlots, cleaned].sort(),
      });
    }
    setNewSlot('');
  };

  return (
    <div className="space-y-8">
      <h2 className="font-serif text-3xl text-charcoal">
        {language === 'de' ? 'Boutique-Termine (Wien)' : 'Vienna Boutique Appointments'} (
        {appointments.length})
      </h2>

      {/* Manage Time Slots */}
      <section className="bg-white border border-champagne/60 p-6">
        <h3 className="font-serif text-xl mb-3">Available Demonstration Time Slots</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {siteSettings.availableTimeSlots.map((slot) => (
            <span
              key={slot}
              className="inline-flex items-center gap-2 bg-ivory border border-champagne px-3 py-1 text-xs"
            >
              {slot}
              <button
                type="button"
                onClick={() =>
                  updateSiteSettings({
                    availableTimeSlots: siteSettings.availableTimeSlots.filter((s) => s !== slot),
                  })
                }
                className="text-stone hover:text-red-700"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <form onSubmit={addSlot} className="flex gap-2 max-w-xs">
          <input
            placeholder="HH:mm (e.g. 15:30)"
            value={newSlot}
            onChange={(e) => setNewSlot(e.target.value)}
            className="input-luxury py-1.5 text-xs"
          />
          <button type="submit" className="btn-primary py-1.5 px-4">
            Add
          </button>
        </form>
      </section>

      {/* Appointments List */}
      <div className="space-y-3">
        {appointments.map((apt) => (
          <div
            key={apt.id}
            className="bg-white border border-champagne/60 p-5 flex flex-wrap items-start justify-between gap-4 text-xs"
          >
            <div>
              <p className="font-medium text-charcoal text-sm">
                {apt.referenceCode} · {apt.customerName}
              </p>
              <p className="text-stone mt-0.5">
                {apt.date} at {apt.timeSlot} (Europe/Vienna) · {apt.type}
              </p>
              <p className="text-stone">
                {apt.email} {apt.phone ? `· ${apt.phone}` : ''}
              </p>
              {apt.notes && <p className="text-charcoal mt-2 italic">“{apt.notes}”</p>}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={apt.status}
                onChange={(e) =>
                  updateAppointmentStatus(apt.id, e.target.value as AppointmentStatus)
                }
                className="bg-ivory border border-champagne px-3 py-1.5 text-xs"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="rescheduled">Rescheduled</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
