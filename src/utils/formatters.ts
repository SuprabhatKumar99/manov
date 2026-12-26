import { useEffect } from 'react';
import type { Language, MetalColour } from '../types';

export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = `${title} | MANOV Vienna (Concept Prototype)`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }
  }, [title, description]);
}

export function formatMetalLabel(metal: MetalColour, lang: Language): string {
  const labels: Record<MetalColour, { en: string; de: string }> = {
    'yellow-gold': { en: 'Yellow Gold', de: 'Gelbgold' },
    'white-gold': { en: 'White Gold', de: 'Weißgold' },
    'rose-gold': { en: 'Rose Gold', de: 'Roségold' },
  };
  return labels[metal][lang];
}

export function getMetalSwatchHex(metal: MetalColour): string {
  switch (metal) {
    case 'yellow-gold':
      return '#D8B467';
    case 'white-gold':
      return '#E5E4E0';
    case 'rose-gold':
      return '#DFAC95';
  }
}

export function formatDateVienna(iso: string, lang: Language): string {
  const locale = lang === 'de' ? 'de-AT' : 'en-GB';
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeZone: 'Europe/Vienna',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
