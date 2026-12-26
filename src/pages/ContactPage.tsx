import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { translations } from '../i18n/translations';
import { usePageMeta } from '../utils/formatters';

export const ContactPage: React.FC = () => {
  const { language, siteSettings } = useStore();
  const t = translations[language];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  usePageMeta(t.nav.contact, 'Contact MANOV Vienna demonstration concierge.');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !message.trim()) return;
    setSent(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-[10px] uppercase tracking-editorial text-gold">CONCIERGE · VIENNA</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-light text-charcoal">
            {t.nav.contact}
          </h1>
          <p className="text-sm text-stone leading-relaxed">
            {language === 'de'
              ? 'Dies ist ein Demonstrations-Kontaktformular im Rahmen des inoffiziellen MANOV-Prototyps. Nachrichten werden nicht extern versendet.'
              : 'This is a demonstration contact concierge within the unofficial MANOV concept prototype. Messages are simulated locally.'}
          </p>
          <div className="space-y-4 pt-4 text-xs text-charcoal">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span>{siteSettings.boutiqueAddress}</span>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span>
                {language === 'de' ? siteSettings.boutiqueHoursDe : siteSettings.boutiqueHoursEn}
              </span>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span>concierge@manov-demo.example</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-champagne/60 p-6 sm:p-10">
          {sent ? (
            <div className="text-center py-10">
              <CheckCircle2 className="w-10 h-10 text-gold mx-auto stroke-[1.25] mb-3" />
              <h2 className="font-serif text-3xl mb-2">
                {language === 'de' ? 'Nachricht erhalten (Demo)' : 'Message Received (Demo)'}
              </h2>
              <p className="text-xs text-stone mb-6">
                {language === 'de'
                  ? 'Vielen Dank für Ihre Demonstrationsanfrage.'
                  : 'Thank you for testing the MANOV concierge enquiry flow.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setMessage('');
                }}
                className="btn-secondary"
              >
                {language === 'de' ? 'Neue Nachricht' : 'Send Another'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="label-luxury">
                  {language === 'de' ? 'Ihr Name' : 'Your Name'} *
                </label>
                <input
                  required
                  className="input-luxury"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
              <div>
                <label className="label-luxury">
                  {language === 'de' ? 'Nachricht' : 'Message'} *
                </label>
                <textarea
                  required
                  rows={5}
                  className="input-luxury"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary">
                {language === 'de' ? 'Nachricht senden (Demo)' : 'Send Enquiry (Demo)'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
