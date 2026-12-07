import { LangCode } from '../config/seo';

const LOCALE_MAP: Record<LangCode, string> = {
  de: 'de-DE',
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  pt: 'pt-PT',
  ar: 'ar-EG',
  hi: 'hi-IN',
  ru: 'ru-RU',
  zh: 'zh-CN',
  ja: 'ja-JP',
};

export function formatCurrency(value: number, lang: LangCode): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(LOCALE_MAP[lang], {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatPercent(value: number, lang: LangCode, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${new Intl.NumberFormat(LOCALE_MAP[lang], {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe)} %`;
}
