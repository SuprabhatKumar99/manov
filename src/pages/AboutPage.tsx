import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../stores/useStore';
import { IMAGE_PATHS } from '../data/seedData';
import { usePageMeta } from '../utils/formatters';

export const AboutPage: React.FC = () => {
  const { language } = useStore();
  usePageMeta(
    language === 'de' ? 'Unsere Geschichte' : 'Our Story',
    'MANOV Vienna concept prototype — Austrian quiet luxury and lab-grown diamond craft.'
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-16">
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-[10px] uppercase tracking-editorial text-gold mb-3">
          VIENNA · CONCEPT STORY
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-light text-charcoal mb-5">
          {language === 'de'
            ? 'Moderne Wiener Goldschmiedekunst trifft Lab-Grown Diamanten.'
            : 'Modern Viennese Goldsmithing Meets Lab-Grown Diamonds.'}
        </h1>
        <p className="text-sm text-stone leading-relaxed">
          {language === 'de'
            ? 'Diese Seite ist Teil eines inoffiziellen Konzept-Prototyps für MANOV Wien. Sie demonstriert die redaktionelle Markenerzählung rund um Klarheit, Proportion und zeitlose Ästhetik ohne erfundene Zertifikate oder historische Behauptungen.'
            : 'This editorial page is part of an unofficial concept prototype created to demonstrate MANOV Vienna’s quiet-luxury digital positioning — focusing on proportion, clarity and personal craftsmanship without fabricated awards or historical claims.'}
        </p>
      </div>

      <div className="overflow-hidden border border-champagne/50 bg-white">
        <img
          src={IMAGE_PATHS.editorialAtelier}
          alt="MANOV Vienna Salon Concept"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {[
          {
            title: language === 'de' ? 'Präzise Proportion' : 'Architectural Proportion',
            body:
              language === 'de'
                ? 'Jede Fassung wird darauf abgestimmt, dem Diamanten maximales Licht und eine ausgewogene Silhouette auf der Hand zu verleihen.'
                : 'Every setting silhouette is proportioned to maximise natural light return while maintaining an understated profile on the hand.',
          },
          {
            title: language === 'de' ? 'Transparente Auswahl' : 'Transparent Selection',
            body:
              language === 'de'
                ? 'Kundinnen und Kunden vergleichen Karat, Farbe, Reinheit und Legierung direkt mit nachvollziehbarer EUR-Preisgestaltung.'
                : 'Clients compare carat, colour, clarity and solid 14K/18K gold alloys with transparent, deterministic EUR pricing.',
          },
          {
            title: language === 'de' ? 'Persönliche Begleitung' : 'Personal Consultation',
            body:
              language === 'de'
                ? 'Ob sofort verfügbares Stück, konfigurierter Verlobungsring oder Maßanfertigung — Online-Erlebnis und Wiener Salon greifen nahtlos ineinander.'
                : 'Whether acquiring a ready-to-ship piece, designing an engagement ring or commissioning bespoke work, digital tools and Vienna consultations work as one.',
          },
        ].map((item) => (
          <div key={item.title} className="border-t border-champagne pt-5">
            <h2 className="font-serif text-2xl text-charcoal mb-2">{item.title}</h2>
            <p className="text-xs text-stone leading-relaxed">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="text-center pt-4 flex flex-wrap justify-center gap-4">
        <Link to="/design-your-ring" className="btn-primary gap-2">
          {language === 'de' ? 'Ring gestalten' : 'Design Your Ring'}
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link to="/appointments" className="btn-secondary">
          {language === 'de' ? 'Boutique-Termin buchen' : 'Book a Vienna Appointment'}
        </Link>
      </div>
    </div>
  );
};
