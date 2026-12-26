import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { translations } from '../i18n/translations';
import { formatEurCents } from '../features/pricing/pricingEngine';
import { usePageMeta } from '../utils/formatters';
import type { CustomerAddress } from '../types';

export const CheckoutPage: React.FC = () => {
  const { language, cart, pricingConfig, placeDemoOrder } = useStore();
  const t = translations[language].checkout;
  const navigate = useNavigate();

  usePageMeta(t.title, 'MANOV Vienna simulated demonstration checkout.');

  const [step, setStep] = useState<number>(1);
  const [customer, setCustomer] = useState<CustomerAddress>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    street: '',
    houseNumber: '',
    apartment: '',
    postalCode: '',
    city: 'Wien',
    country: 'AT',
  });
  const [deliveryMethod, setDeliveryMethod] = useState<'insured-courier' | 'vienna-boutique-pickup'>(
    'insured-courier'
  );
  const [notes, setNotes] = useState('');
  const [simulatedMethod, setSimulatedMethod] = useState<'demo-invoice' | 'demo-card-sim'>(
    'demo-invoice'
  );
  const [error, setError] = useState<string | null>(null);

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl mb-4">
          {translations[language].cart.emptyTitle}
        </h1>
        <Link to="/collections" className="btn-primary">
          {translations[language].cart.continueShopping}
        </Link>
      </div>
    );
  }

  const subtotalCents = cart.reduce((s, i) => s + i.unitPriceCents * i.quantity, 0);
  const shippingCents =
    deliveryMethod === 'vienna-boutique-pickup' ||
    subtotalCents >= pricingConfig.freeShippingThresholdCents
      ? 0
      : pricingConfig.shippingStandardCents;
  const totalCents = subtotalCents + shippingCents;

  const validateStep1 = () => {
    if (!customer.firstName.trim() || !customer.lastName.trim() || !customer.email.includes('@')) {
      setError(
        language === 'de'
          ? 'Bitte geben Sie Vorname, Nachname und eine gültige E-Mail-Adresse ein.'
          : 'Please enter first name, last name and a valid email address.'
      );
      return false;
    }
    setError(null);
    return true;
  };

  const validateStep2 = () => {
    const plzRegex = customer.country === 'AT' ? /^\d{4}$/ : /^\d{5}$/;
    if (!customer.street.trim() || !customer.houseNumber.trim() || !customer.city.trim()) {
      setError(
        language === 'de'
          ? 'Bitte vervollständigen Sie Straße, Hausnummer und Ort.'
          : 'Please complete street, house number and city.'
      );
      return false;
    }
    if (!plzRegex.test(customer.postalCode.trim())) {
      setError(
        customer.country === 'AT'
          ? language === 'de'
            ? 'Österreichische Postleitzahlen bestehen aus 4 Ziffern (z. B. 1010).'
            : 'Austrian postal codes require 4 digits (e.g. 1010).'
          : language === 'de'
            ? 'Deutsche Postleitzahlen bestehen aus 5 Ziffern (z. B. 80539).'
            : 'German postal codes require 5 digits (e.g. 80539).'
      );
      return false;
    }
    setError(null);
    return true;
  };

  const handlePlaceOrder = () => {
    placeDemoOrder({ customer, deliveryMethod, notes });
    navigate('/order-confirmation');
  };

  const steps = [
    { num: 1, label: t.stepCustomer },
    { num: 2, label: t.stepShipping },
    { num: 3, label: t.stepDelivery },
    { num: 4, label: t.stepReview },
    { num: 5, label: t.stepPayment },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Demo Notice */}
      <div className="bg-charcoal text-ivory p-4 mb-8 flex items-start gap-3 text-xs">
        <AlertCircle className="w-4 h-4 text-champagne shrink-0 mt-0.5" />
        <p>{t.demoNotice}</p>
      </div>

      <h1 className="font-serif text-4xl font-light text-charcoal mb-8">{t.title}</h1>

      {/* Progress */}
      <div className="grid grid-cols-5 gap-2 mb-10">
        {steps.map((s) => (
          <div
            key={s.num}
            className={`pt-2 border-t-2 text-xs ${
              step >= s.num ? 'border-charcoal text-charcoal' : 'border-champagne text-stone'
            }`}
          >
            <span className="text-[10px] uppercase tracking-editorial block">0{s.num}</span>
            <span className="hidden sm:inline">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 bg-white border border-champagne/60 p-6 sm:p-8">
          {error && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl">{t.stepCustomer}</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-luxury">
                    {language === 'de' ? 'Vorname' : 'First Name'} *
                  </label>
                  <input
                    className="input-luxury"
                    value={customer.firstName}
                    onChange={(e) => setCustomer({ ...customer, firstName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-luxury">
                    {language === 'de' ? 'Nachname' : 'Last Name'} *
                  </label>
                  <input
                    className="input-luxury"
                    value={customer.lastName}
                    onChange={(e) => setCustomer({ ...customer, lastName: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-luxury">E-Mail *</label>
                  <input
                    type="email"
                    className="input-luxury"
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-luxury">
                    {language === 'de' ? 'Telefon (Optional)' : 'Phone (Optional)'}
                  </label>
                  <input
                    type="tel"
                    className="input-luxury"
                    placeholder="+43 ..."
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => validateStep1() && setStep(2)}
                className="btn-primary"
              >
                {translations[language].configurator.nextStep}
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl">{t.stepShipping}</h2>
              <div>
                <label className="label-luxury">
                  {language === 'de' ? 'Land' : 'Country'} *
                </label>
                <select
                  className="input-luxury"
                  value={customer.country}
                  onChange={(e) =>
                    setCustomer({ ...customer, country: e.target.value as 'AT' | 'DE' })
                  }
                >
                  <option value="AT">Österreich (Austria)</option>
                  <option value="DE">Deutschland (Germany)</option>
                </select>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="label-luxury">
                    {language === 'de' ? 'Straße' : 'Street'} *
                  </label>
                  <input
                    className="input-luxury"
                    placeholder="Kohlmarkt"
                    value={customer.street}
                    onChange={(e) => setCustomer({ ...customer, street: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-luxury">
                    {language === 'de' ? 'Hausnr.' : 'House No.'} *
                  </label>
                  <input
                    className="input-luxury"
                    placeholder="14"
                    value={customer.houseNumber}
                    onChange={(e) => setCustomer({ ...customer, houseNumber: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="label-luxury">
                    {language === 'de' ? 'PLZ' : 'Postal Code'} *
                  </label>
                  <input
                    className="input-luxury"
                    placeholder={customer.country === 'AT' ? '1010' : '80539'}
                    value={customer.postalCode}
                    onChange={(e) => setCustomer({ ...customer, postalCode: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-luxury">
                    {language === 'de' ? 'Ort' : 'City'} *
                  </label>
                  <input
                    className="input-luxury"
                    value={customer.city}
                    onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-luxury">
                    {language === 'de' ? 'Stiege / Top' : 'Apt / Suite'}
                  </label>
                  <input
                    className="input-luxury"
                    placeholder="Top 4"
                    value={customer.apartment}
                    onChange={(e) => setCustomer({ ...customer, apartment: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary">
                  {translations[language].configurator.prevStep}
                </button>
                <button
                  type="button"
                  onClick={() => validateStep2() && setStep(3)}
                  className="btn-primary"
                >
                  {translations[language].configurator.nextStep}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl">{t.stepDelivery}</h2>
              <div className="space-y-3">
                <label className="flex items-start gap-3 p-4 border border-champagne cursor-pointer hover:border-charcoal">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === 'insured-courier'}
                    onChange={() => setDeliveryMethod('insured-courier')}
                    className="mt-1 accent-charcoal"
                  />
                  <div className="flex-1 text-xs">
                    <p className="font-medium text-charcoal">
                      {language === 'de'
                        ? 'Versicherter Wertkurier (AT / DE)'
                        : 'Insured Value Courier (Austria & Germany)'}
                    </p>
                    <p className="text-stone mt-1">
                      {language === 'de'
                        ? 'Diskrete Luxusverpackung mit persönlicher Übergabe und Unterschrift.'
                        : 'Discreet presentation packaging with signature-required handover.'}
                    </p>
                  </div>
                  <span className="text-xs font-medium">
                    {translations[language].cart.complimentary}
                  </span>
                </label>

                <label className="flex items-start gap-3 p-4 border border-champagne cursor-pointer hover:border-charcoal">
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === 'vienna-boutique-pickup'}
                    onChange={() => setDeliveryMethod('vienna-boutique-pickup')}
                    className="mt-1 accent-charcoal"
                  />
                  <div className="flex-1 text-xs">
                    <p className="font-medium text-charcoal">
                      {language === 'de'
                        ? 'Abholung in der Boutique Wien (Kohlmarkt)'
                        : 'Private Collection — Vienna Boutique (Kohlmarkt)'}
                    </p>
                    <p className="text-stone mt-1">
                      {language === 'de'
                        ? 'Persönliche Übergabe und Größenprüfung im Salon.'
                        : 'Personal inspection and fit confirmation in our Vienna salon.'}
                    </p>
                  </div>
                  <span className="text-xs font-medium">
                    {translations[language].cart.complimentary}
                  </span>
                </label>
              </div>

              <div>
                <label className="label-luxury">
                  {language === 'de' ? 'Hinweise zur Lieferung (Optional)' : 'Delivery Notes (Optional)'}
                </label>
                <textarea
                  rows={2}
                  className="input-luxury"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary">
                  {translations[language].configurator.prevStep}
                </button>
                <button type="button" onClick={() => setStep(4)} className="btn-primary">
                  {translations[language].configurator.nextStep}
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2 className="font-serif text-2xl">{t.stepReview}</h2>
              <div className="bg-ivory p-4 border border-champagne/60 text-xs space-y-1">
                <p className="font-medium text-charcoal">
                  {customer.firstName} {customer.lastName} · {customer.email}
                </p>
                <p className="text-stone">
                  {customer.street} {customer.houseNumber}
                  {customer.apartment ? `, ${customer.apartment}` : ''}, {customer.postalCode}{' '}
                  {customer.city} ({customer.country})
                </p>
              </div>

              <div className="divide-y divide-champagne/40 border-y border-champagne/50 text-xs">
                {cart.map((item) => (
                  <div key={item.id} className="py-3 flex justify-between gap-4">
                    <span>
                      {item.kind === 'ready-to-ship'
                        ? `${item.name[language]} (×${item.quantity})`
                        : `Custom Ring: ${item.configuration.settingId} · ${item.configuration.carat.toFixed(2)}ct ${item.configuration.shapeId}`}
                    </span>
                    <span className="font-medium">
                      {formatEurCents(item.unitPriceCents * item.quantity, language)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(3)} className="btn-secondary">
                  {translations[language].configurator.prevStep}
                </button>
                <button type="button" onClick={() => setStep(5)} className="btn-primary">
                  {translations[language].configurator.nextStep}
                </button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-gold" />
                <h2 className="font-serif text-2xl">{t.stepPayment}</h2>
              </div>

              <div className="bg-ivory border border-gold/50 p-4 text-xs text-stone leading-relaxed">
                <strong className="text-charcoal block mb-1">
                  {language === 'de'
                    ? 'Keine echte Zahlungsabwicklung'
                    : 'Zero Real Payment Processing'}
                </strong>
                {language === 'de'
                  ? 'Dieser Schritt simuliert eine erfolgreiche Shopify-Checkout-Autorisierung ohne Eingabe realer Kreditkarten- oder Bankdaten.'
                  : 'This step simulates a completed Shopify checkout authorisation without requesting real card numbers or bank credentials.'}
              </div>

              <div className="space-y-3 text-xs">
                <label className="flex items-center gap-3 p-4 border border-champagne cursor-pointer">
                  <input
                    type="radio"
                    name="simpay"
                    checked={simulatedMethod === 'demo-invoice'}
                    onChange={() => setSimulatedMethod('demo-invoice')}
                    className="accent-charcoal"
                  />
                  <CheckCircle2 className="w-4 h-4 text-gold" />
                  <span>
                    {language === 'de'
                      ? 'Simulierte SEPA / Rechnung (Demonstration)'
                      : 'Simulated SEPA / Invoice Authorisation (Demo)'}
                  </span>
                </label>
                <label className="flex items-center gap-3 p-4 border border-champagne cursor-pointer">
                  <input
                    type="radio"
                    name="simpay"
                    checked={simulatedMethod === 'demo-card-sim'}
                    onChange={() => setSimulatedMethod('demo-card-sim')}
                    className="accent-charcoal"
                  />
                  <ShieldCheck className="w-4 h-4 text-gold" />
                  <span>
                    {language === 'de'
                      ? 'Simulierte Test-Zahlung (Keine Kartendaten erforderlich)'
                      : 'Simulated Instant Payment Token (No Card Input Required)'}
                  </span>
                </label>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(4)} className="btn-secondary">
                  {translations[language].configurator.prevStep}
                </button>
                <button type="button" onClick={handlePlaceOrder} className="btn-gold">
                  {t.placeOrder} · {formatEurCents(totalCents, language)}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Order Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-champagne/60 p-6 space-y-4">
          <h3 className="font-serif text-xl">
            {language === 'de' ? 'Bestellübersicht' : 'Your Selection'} ({cart.length})
          </h3>
          <div className="space-y-2 text-xs border-b border-champagne/40 pb-4">
            <div className="flex justify-between">
              <span className="text-stone">{translations[language].cart.subtotal}</span>
              <span>{formatEurCents(subtotalCents, language)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone">{translations[language].cart.shipping}</span>
              <span>
                {shippingCents === 0
                  ? translations[language].cart.complimentary
                  : formatEurCents(shippingCents, language)}
              </span>
            </div>
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-xs uppercase tracking-editorial">Total</span>
            <span className="font-serif text-2xl">{formatEurCents(totalCents, language)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
};
