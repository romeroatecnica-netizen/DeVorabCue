export const CANONICAL_BASE_URL = 'https://bastelar.com/de/vorabpauschale/';

export const SUPPORTED_LANGS = [
  'de',
  'en',
  'es',
  'fr',
  'pt',
  'ar',
  'hi',
  'ru',
  'zh',
  'ja',
] as const;

export type LangCode = (typeof SUPPORTED_LANGS)[number];

export const DEFAULT_LANG: LangCode = 'de';

export const LANG_LABELS: Record<LangCode, { native: string; code: string; dir: 'ltr' | 'rtl' }> = {
  de: { native: 'Deutsch', code: 'DE', dir: 'ltr' },
  en: { native: 'English', code: 'EN', dir: 'ltr' },
  es: { native: 'Español', code: 'ES', dir: 'ltr' },
  fr: { native: 'Français', code: 'FR', dir: 'ltr' },
  pt: { native: 'Português', code: 'PT', dir: 'ltr' },
  ar: { native: 'العربية', code: 'AR', dir: 'rtl' },
  hi: { native: 'हिन्दी', code: 'HI', dir: 'ltr' },
  ru: { native: 'Русский', code: 'RU', dir: 'ltr' },
  zh: { native: '中文', code: 'ZH', dir: 'ltr' },
  ja: { native: '日本語', code: 'JA', dir: 'ltr' },
};

export function getCanonicalUrlForLang(lang: LangCode): string {
  if (lang === DEFAULT_LANG) {
    return CANONICAL_BASE_URL;
  }
  return `${CANONICAL_BASE_URL}?lang=${lang}`;
}
