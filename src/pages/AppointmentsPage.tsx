import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Calendar, CheckCircle2, Clock, MapPin, Shield } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { translations } from '../i18n/translations';
import { IMAGE_PATHS } from '../data/seedData';
import { usePageMeta } from '../utils/formatters';
import type { AppointmentType } from '../types';

export const AppointmentsPage: React.FC = () => {
  const { language, siteSettings, appointments, bookAppointment } = useStore();
  const t = translations[language].appointments;

  usePageMeta(t.title, 'Book a private demonstration consultation at MANOV Vienna Boutique.');

  const todayVienna = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Vienna',
  }).format(new Date());

  const [type, setType] = useState<AppointmentType>('engagement-ring');
  const [date, setDate] = useState<string>(todayVienna);
  const [timeSlot, setTimeSlot] = useState<string>(siteSettings.availableTimeSlots[0] ?? '10:30');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const bookedSlotsForDate = useMemo(
    () =>
      appointments
        .filter((a) => a.date === date && a.status !== 'cancelled')
        .map((a) => a.timeSlot),
    [appointments, date]
  );

  const appointmentTypes: { id: AppointmentType; label: string }[] = [
    {
      id: 'engagement-ring',
      label: language === 'de' ? 'Verlobungsring-Beratung' : 'Engagement Ring Consultation',
    },
    {
      id: 'bespoke',
      label: language === 'de' ? 'Maßanfertigung-Beratung' : 'Bespoke Jewellery Consultation',
    },
    {
      id: 'diamond',
      label: language === 'de' ? 'Diamanten-Beratung' : 'Diamond Consultation',
    },
    {
      id: 'viewing',
      label: language === 'de' ? 'Kollektions-Ansicht' : 'Jewellery Viewing',
    },
    {
      id: 'general',
      label: language === 'de' ? 'Allgemeiner Boutique-Termin' : 'General Boutique Appointment',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.includes('@')) {
      setError(
        language === 'de'
          ? 'Bitte geben Sie Ihren Namen und eine gültige E-Mail-Adresse ein.'
          : 'Please enter your name and a valid email address.'
      );
      return;
    }

    const res = bookAppointment({
      type,
      date,
      timeSlot,
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      notes: notes.trim(),
    });

    if (!res.ok) {
      setError(t.duplicateError);
      return;
    }

    setError(null);
    setConfirmedRef(res.appointment?.referenceCode ?? 'APT-VIE');
  };

  if (confirmedRef) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20">
        <div className="bg-white border border-champagne p-10 text-center">
          <CheckCircle2 className="w-10 h-10 text-gold mx-auto stroke-[1.25] mb-4" />
          <p className="text-[10px] uppercase tracking-editorial text-gold mb-2">
            {confirmedRef} · {date} · {timeSlot} (Europe/Vienna)
          </p>
          <h1 className="font-serif text-4xl font-light mb-3">{t.confirmedTitle}</h1>
          <p className="text-sm text-stone mb-8">{t.demoNotice}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/admin/appointments" className="btn-primary gap-2">
              <Shield className="w-4 h-4" />
              {language === 'de' ? 'Im Admin-Kalender ansehen' : 'Manage in Admin Panel'}
            </Link>
            <button
              type="button"
              onClick={() => setConfirmedRef(null)}
              className="btn-secondary"
            >
              {language === 'de' ? 'Weiteren Termin buchen' : 'Book Another Slot'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="grid lg:grid-cols-12 gap-12 items-start">
        {/* Boutique Info */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-[10px] uppercase tracking-editorial text-gold mb-2">
              VIENNA SALON · EUROPE/VIENNA
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-light text-charcoal mb-4">
              {t.title}
            </h1>
            <p className="text-sm text-stone leading-relaxed">{t.subtitle}</p>
          </div>

          <div className="overflow-hidden border border-champagne/50 bg-white">
            <img
              src={IMAGE_PATHS.editorialAtelier}
              alt="Vienna Boutique Salon"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="bg-white border border-champagne/50 p-6 space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span>{siteSettings.boutiqueAddress}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span>
                {language === 'de' ? siteSettings.boutiqueHoursDe : siteSettings.boutiqueHoursEn}
              </span>
            </div>
          </div>

          <div className="bg-linen border border-champagne/70 p-4 flex items-start gap-3 text-xs text-stone">
            <AlertCircle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
            <p>{t.demoNotice}</p>
          </div>
        </div>

        {/* Booking Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-champagne/60 p-6 sm:p-10 space-y-6"
        >
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-800">{error}</div>
          )}

          <div>
            <label className="label-luxury">
              {language === 'de' ? 'Art der Beratung' : 'Consultation Type'}
            </label>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {appointmentTypes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setType(item.id)}
                  className={`p-3.5 border text-left text-xs transition-colors ${
                    type === item.id
                      ? 'border-charcoal bg-ivory font-medium text-charcoal'
                      : 'border-champagne/70 text-stone hover:border-charcoal'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="label-luxury">
                {language === 'de' ? 'Datum (Wien)' : 'Date (Europe/Vienna)'} *
              </label>
              <input
                type="date"
                min={todayVienna}
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-luxury"
              />
            </div>

            <div>
              <label className="label-luxury">
                {language === 'de' ? 'Verfügbare Uhrzeiten' : 'Available Time Slots'} *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {siteSettings.availableTimeSlots.map((slot) => {
                  const isBooked = bookedSlotsForDate.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={isBooked}
                      onClick={() => setTimeSlot(slot)}
                      className={`py-2.5 text-xs border transition-colors ${
                        isBooked
                          ? 'border-champagne/40 text-stone/40 line-through cursor-not-allowed bg-linen/40'
                          : timeSlot === slot
                            ? 'border-charcoal bg-charcoal text-ivory font-medium'
                            : 'border-champagne text-charcoal hover:border-charcoal'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="label-luxury">
                {language === 'de' ? 'Ihr Name' : 'Full Name'} *
              </label>
              <input
                required
                className="input-luxury"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div>
              <label className="label-luxury">E-Mail *</label>
              <input
                required
                type="email"
                className="input-luxury"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="label-luxury">
              {language === 'de' ? 'Telefon (Optional)' : 'Phone (Optional)'}
            </label>
            <input
              type="tel"
              className="input-luxury"
              placeholder="+43 ..."
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div>
            <label className="label-luxury">
              {language === 'de' ? 'Hinweise / Wünsche (Optional)' : 'Consultation Notes (Optional)'}
            </label>
            <textarea
              rows={3}
              className="input-luxury"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary gap-2 w-full sm:w-auto">
            <Calendar className="w-4 h-4" />
            {t.bookCta}
          </button>
        </form>
      </div>
    </div>
  );
};
