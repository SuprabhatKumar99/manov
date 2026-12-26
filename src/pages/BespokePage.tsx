import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ImagePlus, Shield, Trash2 } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { translations } from '../i18n/translations';
import { IMAGE_PATHS } from '../data/seedData';
import { usePageMeta } from '../utils/formatters';
import type { MetalOptionId, UploadedRefImage } from '../types';

const MAX_IMAGES = 4;
const MAX_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const BespokePage: React.FC = () => {
  const { language, catalog, submitBespokeRequest } = useStore();
  const t = translations[language].bespoke;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  usePageMeta(t.title, 'Request a bespoke lab-grown diamond jewellery commission in Vienna.');

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [jewelleryType, setJewelleryType] = useState('Engagement Ring');
  const [preferredMetal, setPreferredMetal] = useState<MetalOptionId>('18k-yellow-gold');
  const [diamondPreferences, setDiamondPreferences] = useState('');
  const [estimatedBudgetEur, setEstimatedBudgetEur] = useState('€3,000 – €5,000');
  const [desiredCompletionDate, setDesiredCompletionDate] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<UploadedRefImage[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const processFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    setError(null);

    const incoming = Array.from(fileList);
    if (images.length + incoming.length > MAX_IMAGES) {
      setError(
        language === 'de'
          ? `Maximal ${MAX_IMAGES} Referenzbilder erlaubt.`
          : `Maximum of ${MAX_IMAGES} reference images allowed.`
      );
      return;
    }

    for (const file of incoming) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(
          language === 'de'
            ? 'Nur JPEG, PNG oder WebP Bilder sind zulässig.'
            : 'Only JPEG, PNG or WebP images are supported.'
        );
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        setError(
          language === 'de'
            ? `Datei "${file.name}" überschreitet das Limit von 3 MB.`
            : `File "${file.name}" exceeds the 3 MB size limit.`
        );
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => [
            ...prev,
            {
              id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: file.name,
              sizeBytes: file.size,
              mimeType: file.type,
              dataUrl: reader.result as string,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.includes('@') || description.trim().length < 15) {
      setError(
        language === 'de'
          ? 'Bitte füllen Sie Name, gültige E-Mail und eine kurze Beschreibung (mind. 15 Zeichen) aus.'
          : 'Please complete your name, a valid email address, and a design description (at least 15 characters).'
      );
      return;
    }

    const req = submitBespokeRequest({
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      jewelleryType,
      preferredMetal,
      diamondPreferences: diamondPreferences.trim(),
      estimatedBudgetEur,
      desiredCompletionDate,
      description: description.trim(),
      referenceImages: images,
    });
    setSubmittedRef(req.referenceCode);
  };

  if (submittedRef) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20">
        <div className="bg-white border border-champagne p-10 text-center">
          <CheckCircle2 className="w-10 h-10 text-gold mx-auto stroke-[1.25] mb-4" />
          <p className="text-[10px] uppercase tracking-editorial text-gold mb-2">
            Ref: {submittedRef}
          </p>
          <h1 className="font-serif text-4xl font-light mb-3">{t.confirmedTitle}</h1>
          <p className="text-sm text-stone mb-8">
            {language === 'de'
              ? 'Ihre Maßanfertigungs-Anfrage wurde inklusive Referenzbildern lokal gespeichert und ist im Admin-Dashboard abrufbar.'
              : 'Your bespoke enquiry and reference images have been saved locally and are now visible in the Administration Dashboard.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/admin/bespoke-requests" className="btn-primary gap-2">
              <Shield className="w-4 h-4" />
              {language === 'de' ? 'Im Admin-Dashboard prüfen' : 'Inspect in Admin Dashboard'}
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedRef(null);
                setDescription('');
                setImages([]);
              }}
              className="btn-secondary"
            >
              {language === 'de' ? 'Weitere Anfrage erstellen' : 'Submit Another Request'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Header Split */}
      <div className="grid lg:grid-cols-12 gap-12 items-center mb-14">
        <div className="lg:col-span-6">
          <p className="text-[10px] uppercase tracking-editorial text-gold mb-2">
            MANOV · ATELIER VIENNA
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-light text-charcoal mb-4">
            {t.title}
          </h1>
          <p className="text-sm text-stone leading-relaxed mb-6">{t.subtitle}</p>
          <div className="bg-linen border border-champagne/70 p-4 flex items-start gap-3 text-xs text-stone">
            <AlertCircle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
            <p>{t.demoNotice}</p>
          </div>
        </div>
        <div className="lg:col-span-6 overflow-hidden border border-champagne/50 bg-white">
          <img
            src={IMAGE_PATHS.editorialBespoke}
            alt="Bespoke ring sketch and loose diamonds"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="max-w-4xl mx-auto bg-white border border-champagne/60 p-6 sm:p-10 space-y-6"
      >
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-800">{error}</div>
        )}

        <div className="grid sm:grid-cols-3 gap-5">
          <div>
            <label className="label-luxury">{language === 'de' ? 'Ihr Name' : 'Full Name'} *</label>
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
        </div>

        <div className="grid sm:grid-cols-3 gap-5">
          <div>
            <label className="label-luxury">
              {language === 'de' ? 'Schmuckart' : 'Jewellery Type'}
            </label>
            <select
              className="input-luxury"
              value={jewelleryType}
              onChange={(e) => setJewelleryType(e.target.value)}
            >
              <option value="Engagement Ring">
                {language === 'de' ? 'Verlobungsring' : 'Engagement Ring'}
              </option>
              <option value="Wedding Band">
                {language === 'de' ? 'Trauring / Memoirering' : 'Wedding / Eternity Band'}
              </option>
              <option value="Earrings">{language === 'de' ? 'Ohrringe' : 'Earrings'}</option>
              <option value="Necklace">{language === 'de' ? 'Collier / Anhänger' : 'Necklace / Pendant'}</option>
              <option value="Bracelet">{language === 'de' ? 'Armband / Armreif' : 'Bracelet / Bangle'}</option>
            </select>
          </div>
          <div>
            <label className="label-luxury">
              {language === 'de' ? 'Bevorzugtes Metall' : 'Preferred Metal'}
            </label>
            <select
              className="input-luxury"
              value={preferredMetal}
              onChange={(e) => setPreferredMetal(e.target.value as MetalOptionId)}
            >
              {catalog.metals.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name[language]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-luxury">
              {language === 'de' ? 'Geschätztes Budget' : 'Estimated Budget'}
            </label>
            <select
              className="input-luxury"
              value={estimatedBudgetEur}
              onChange={(e) => setEstimatedBudgetEur(e.target.value)}
            >
              <option value="€1,500 – €3,000">€1,500 – €3,000</option>
              <option value="€3,000 – €5,000">€3,000 – €5,000</option>
              <option value="€5,000 – €8,000">€5,000 – €8,000</option>
              <option value="€8,000+">€8,000+</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="label-luxury">
              {language === 'de' ? 'Diamant-Wünsche' : 'Diamond Preferences'}
            </label>
            <input
              className="input-luxury"
              placeholder={
                language === 'de'
                  ? 'z. B. 2,00 ct Smaragdschliff, D–E, VVS'
                  : 'e.g. 2.00 ct Emerald cut, D–E, VVS'
              }
              value={diamondPreferences}
              onChange={(e) => setDiamondPreferences(e.target.value)}
            />
          </div>
          <div>
            <label className="label-luxury">
              {language === 'de' ? 'Gewünschter Termin' : 'Desired Completion Date'}
            </label>
            <input
              type="date"
              className="input-luxury"
              value={desiredCompletionDate}
              onChange={(e) => setDesiredCompletionDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="label-luxury">
            {language === 'de' ? 'Beschreibung Ihres Wunschdesigns' : 'Design Description'} *
          </label>
          <textarea
            required
            rows={4}
            className="input-luxury"
            placeholder={
              language === 'de'
                ? 'Beschreiben Sie Proportionen, Fassungsdetails oder besondere Wünsche...'
                : 'Describe silhouette, stone orientation, gallery details or heirloom inspirations...'
            }
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Drag-and-Drop Reference Image Upload */}
        <div>
          <label className="label-luxury">
            {language === 'de'
              ? `Referenzbilder (Optional · Max. ${MAX_IMAGES} Bilder, je 3 MB)`
              : `Reference Images (Optional · Up to ${MAX_IMAGES} images, 3 MB each)`}
          </label>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              processFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border border-dashed p-8 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-charcoal bg-ivory'
                : 'border-champagne hover:border-charcoal bg-ivory/40'
            }`}
          >
            <ImagePlus className="w-6 h-6 text-gold mx-auto mb-2 stroke-[1.5]" />
            <p className="text-xs text-charcoal">
              {language === 'de'
                ? 'Bilder hierher ziehen oder klicken zum Auswählen (JPG, PNG, WebP)'
                : 'Drag and drop reference sketches or photos here, or click to browse (JPG, PNG, WebP)'}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => processFiles(e.target.files)}
            />
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              {images.map((img) => (
                <div key={img.id} className="relative border border-champagne bg-ivory p-1.5">
                  <img
                    src={img.dataUrl}
                    alt={img.name}
                    className="w-full aspect-square object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((i) => i.id !== img.id))}
                    className="absolute top-2.5 right-2.5 p-1 bg-charcoal/85 text-ivory hover:bg-charcoal"
                    aria-label={`Remove ${img.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <p className="text-[10px] text-stone truncate mt-1">{img.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" className="btn-primary w-full sm:w-auto">
          {t.submitCta}
        </button>
      </form>
    </div>
  );
};
