import { useEffect } from 'react';
import {
  CANONICAL_BASE_URL,
  getCanonicalUrlForLang,
  LANG_LABELS,
  LangCode,
  SUPPORTED_LANGS,
} from '../config/seo';
import { TranslationBundle } from '../i18n/translations';

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function useSeo(lang: LangCode, t: TranslationBundle) {
  useEffect(() => {
    const dir = LANG_LABELS[lang].dir;
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;

    const canonicalUrl = getCanonicalUrlForLang(lang);

    document.title = t.seo.title;
    upsertMeta('name', 'description', t.seo.description);
    upsertMeta('name', 'keywords', t.seo.keywords);
    upsertMeta('property', 'og:title', t.seo.title);
    upsertMeta('property', 'og:description', t.seo.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('name', 'twitter:title', t.seo.title);
    upsertMeta('name', 'twitter:description', t.seo.description);

    upsertLink('canonical', canonicalUrl);
    upsertLink('alternate', CANONICAL_BASE_URL, 'x-default');
    for (const code of SUPPORTED_LANGS) {
      upsertLink('alternate', getCanonicalUrlForLang(code), code);
    }

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          '@id': `${canonicalUrl}#app`,
          name: t.seo.title,
          url: canonicalUrl,
          mainEntityOfPage: canonicalUrl,
          inLanguage: lang,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
          description: t.seo.description,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'EUR',
          },
        },
        {
          '@type': 'HowTo',
          name: t.hero.title,
          description: t.hero.subtitle,
          step: [
            {
              '@type': 'HowToStep',
              name: t.settings.basiszinsLabel,
              text: t.settings.basiszinsHint,
            },
            {
              '@type': 'HowToStep',
              name: t.table.title,
              text: t.table.subtitle,
            },
            {
              '@type': 'HowToStep',
              name: t.kpis.verrechnungskonto,
              text: t.chart.subtitle,
            },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: t.editorial.faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      ],
    };

    let script = document.getElementById('devorabcue-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'devorabcue-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);
  }, [lang, t]);
}
