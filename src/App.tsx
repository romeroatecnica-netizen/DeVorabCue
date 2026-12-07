import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  FileJson,
  Printer,
  RotateCcw,
  Share2,
  Upload,
} from 'lucide-react';
import { DeVorabCueSvg } from './components/DeVorabCueSvg';
import { PositionsTable } from './components/PositionsTable';
import { PrintSummary } from './components/PrintSummary';
import { VorabChartSvg } from './components/VorabChartSvg';
import {
  DEFAULT_LANG,
  LANG_LABELS,
  LangCode,
  SUPPORTED_LANGS,
} from './config/seo';
import { useSeo } from './hooks/useSeo';
import { TRANSLATIONS } from './i18n/translations';
import { formatCurrency, formatPercent } from './utils/formatters';
import {
  buildCsvReport,
  decodeStateFromHash,
  encodeStateToHash,
  EtfPosition,
  PersistedState,
  PRESET_CONFIGS,
  PresetId,
  simulatePortfolio,
  TaxSettings,
} from './utils/vorabEngine';

const STORAGE_STATE_KEY = 'devorabcue_state_v9_4';
const STORAGE_LANG_KEY = 'devorabcue_lang_v9_4';

const PRESET_ORDER: PresetId[] = [
  'aktien_30',
  'unterjaehrig',
  'zusammen_2000',
  'basiszins_sens',
];

function isSupportedLang(value: string | null | undefined): value is LangCode {
  return !!value && (SUPPORTED_LANGS as readonly string[]).includes(value);
}

function detectInitialLang(): LangCode {
  if (typeof window === 'undefined') return DEFAULT_LANG;
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang')?.toLowerCase();
  if (isSupportedLang(queryLang)) return queryLang;

  try {
    const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (isSupportedLang(saved)) return saved;
  } catch {
    // ignore storage errors
  }

  const navLang = window.navigator.language?.slice(0, 2).toLowerCase();
  if (isSupportedLang(navLang)) return navLang;

  return DEFAULT_LANG;
}

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') {
    return structuredClone(PRESET_CONFIGS.aktien_30);
  }

  const hash = window.location.hash || '';
  if (hash.startsWith('#vp=')) {
    const decoded = decodeStateFromHash(hash.slice(4));
    if (decoded) return decoded;
  }
  if (hash.startsWith('#preset=')) {
    const presetKey = hash.slice(8) as PresetId;
    if (presetKey in PRESET_CONFIGS) {
      return structuredClone(PRESET_CONFIGS[presetKey]);
    }
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.positions) && parsed.settings) {
        return parsed;
      }
    }
  } catch {
    // ignore parse/storage errors
  }

  return structuredClone(PRESET_CONFIGS.aktien_30);
}

export default function App() {
  const [lang, setLang] = useState<LangCode>(detectInitialLang);
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [copiedLink, setCopiedLink] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = TRANSLATIONS[lang];
  useSeo(lang, t);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore storage errors
    }
    const url = new URL(window.location.href);
    if (lang === DEFAULT_LANG) {
      url.searchParams.delete('lang');
    } else {
      url.searchParams.set('lang', lang);
    }
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }, [lang]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash || '';
      if (hash.startsWith('#vp=')) {
        const decoded = decodeStateFromHash(hash.slice(4));
        if (decoded) setState(decoded);
      } else if (hash.startsWith('#preset=')) {
        const key = hash.slice(8) as PresetId;
        if (key in PRESET_CONFIGS) {
          setState(structuredClone(PRESET_CONFIGS[key]));
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const simulation = useMemo(
    () => simulatePortfolio(state.positions, state.settings),
    [state.positions, state.settings]
  );

  const updateSettings = (patch: Partial<TaxSettings>) => {
    setState((prev) => ({
      ...prev,
      activePreset: null,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const applyPreset = (presetId: PresetId) => {
    setState(structuredClone(PRESET_CONFIGS[presetId]));
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}#preset=${presetId}`
    );
  };

  const updatePosition = (id: string, patch: Partial<EtfPosition>) => {
    setState((prev) => ({
      ...prev,
      activePreset: null,
      positions: prev.positions.map((pos) => (pos.id === id ? { ...pos, ...patch } : pos)),
    }));
  };

  const addPosition = () => {
    const newId = `pos-${Date.now().toString(36)}`;
    setState((prev) => ({
      ...prev,
      activePreset: null,
      positions: [
        ...prev.positions,
        {
          id: newId,
          name: `ETF Position ${prev.positions.length + 1}`,
          category: 'equity_30',
          partialExemptionPct: 30,
          startValue: 25000,
          endValue: 27200,
          distributions: 0,
          purchaseMonth: 1,
        },
      ],
    }));
  };

  const duplicatePosition = (id: string) => {
    setState((prev) => {
      const target = prev.positions.find((p) => p.id === id);
      if (!target) return prev;
      const copy: EtfPosition = {
        ...target,
        id: `pos-${Date.now().toString(36)}`,
        name: `${target.name} (Copy)`,
      };
      return {
        ...prev,
        activePreset: null,
        positions: [...prev.positions, copy],
      };
    });
  };

  const removePosition = (id: string) => {
    setState((prev) => ({
      ...prev,
      activePreset: null,
      positions: prev.positions.filter((p) => p.id !== id),
    }));
  };

  const handleExportCsv = () => {
    const csv = buildCsvReport(simulation);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devorabcue-vorabpauschale-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devorabcue-scenario-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PersistedState;
        if (!parsed || !Array.isArray(parsed.positions) || !parsed.settings) {
          throw new Error('Invalid JSON structure');
        }
        setState(parsed);
      } catch {
        setImportError('Invalid JSON scenario file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const buildShareableUrl = () => {
    const encoded = encodeStateToHash(state);
    const base = `${window.location.origin}${window.location.pathname}${window.location.search}`;
    return `${base}#vp=${encoded}`;
  };

  const handleCopyShareLink = async () => {
    const shareUrl = buildShareableUrl();
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}#vp=${encodeStateToHash(state)}`
    );
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const handleShareWhatsapp = () => {
    const shareUrl = buildShareableUrl();
    const s = simulation.summary;
    const msg = `DeVorabCue · ${t.kpis.vorabBrutto}: ${formatCurrency(s.totalVorabpauschaleBrutto, lang)} · ${t.kpis.verrechnungskonto}: ${formatCurrency(s.totalVerrechnungskontoCashRequired, lang)} · ${shareUrl}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.location.assign(waUrl);
  };

  const { summary, sensitivity } = simulation;
  const cashRequiredPositive = summary.totalVerrechnungskontoCashRequired > 0.005;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="no-print bg-white border-b border-[#E2E8F0] sticky top-0 z-30">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#calculator"
            className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            DeVorabCue
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]">
            <a
              href="#calculator"
              className="hover:text-[#1E40AF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.calculator}
            </a>
            <a
              href="#positions"
              className="hover:text-[#1E40AF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.positions}
            </a>
            <a
              href="#scenarios"
              className="hover:text-[#1E40AF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.scenarios}
            </a>
            <a
              href="#guide"
              className="hover:text-[#1E40AF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.guide}
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center bg-[#F1F5F9] p-0.5 rounded-lg border border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setLang('de')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === 'de'
                    ? 'bg-[#1E40AF] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                DE
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#1E40AF] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                EN
              </button>
            </div>

            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as LangCode)}
              aria-label="Language selector"
              className="px-2.5 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1E40AF] cursor-pointer"
            >
              {SUPPORTED_LANGS.map((code) => (
                <option key={code} value={code}>
                  {LANG_LABELS[code].code} · {LANG_LABELS[code].native}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="no-print max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero & Action Toolbar */}
        <section id="calculator" className="space-y-5">
          <div className="max-w-4xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] [text-wrap:balance]">
              {t.hero.title}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#475569] leading-relaxed">
              {t.hero.subtitle}
            </p>
            <p className="mt-2 text-xs font-medium text-[#059669]">
              {t.hero.privacyLine}
            </p>
          </div>

          {/* 4 Quick Presets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PRESET_ORDER.map((presetId) => {
              const isActive = state.activePreset === presetId;
              const p = t.presets[presetId];
              return (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => applyPreset(presetId)}
                  className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#EFF6FF] border-[#1E40AF] text-[#0F172A]'
                      : 'bg-white border-[#E2E8F0] hover:border-[#94A3B8] text-[#334155]'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#0F172A]">{p.label}</div>
                  <div className="text-[11px] text-[#64748B] mt-1 font-mono tabular-nums">
                    {p.summary}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
              <span>{t.actions.exportCsv}</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
              <span>{t.actions.exportJson}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#475569]" aria-hidden="true" />
              <span>{t.actions.importJson}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleCopyShareLink}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                copiedLink
                  ? 'bg-[#ECFDF5] border-[#059669] text-[#059669]'
                  : 'bg-white border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC]'
              }`}
            >
              {copiedLink ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Share2 className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
              )}
              <span>{copiedLink ? t.actions.copied : t.actions.copyLink}</span>
            </button>
            <button
              type="button"
              onClick={handleShareWhatsapp}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.actions.shareWhatsapp}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.actions.printA4}</span>
            </button>
            <button
              type="button"
              onClick={() => applyPreset('aktien_30')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#64748B] hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.actions.reset}</span>
            </button>
            {importError && (
              <span className="text-xs text-[#DC2626] font-medium">{importError}</span>
            )}
          </div>
        </section>

        {/* Primary 2-Column Simulator Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Global Tax Parameters */}
          <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#0F172A]">{t.settings.heading}</h2>

            <div className="divide-y divide-[#F1F5F9] space-y-4">
              {/* Basiszins & Legal Factor */}
              <div className="pt-1 space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label
                      htmlFor="basiszins-input"
                      className="text-xs font-semibold text-[#334155]"
                    >
                      {t.settings.basiszinsLabel}
                    </label>
                    <div className="flex items-center gap-1">
                      {[2.29, 2.53, 3.2].map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => updateSettings({ basiszinsPct: rate })}
                          className={`px-2 py-0.5 text-[11px] font-mono tabular-nums rounded border cursor-pointer transition-colors ${
                            Math.abs(state.settings.basiszinsPct - rate) < 0.001
                              ? 'bg-[#EFF6FF] border-[#1E40AF] text-[#1E40AF] font-semibold'
                              : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:border-[#94A3B8]'
                          }`}
                        >
                          {rate.toFixed(2)}%
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="basiszins-input"
                    type="number"
                    step={0.01}
                    min={0}
                    max={15}
                    value={state.settings.basiszinsPct}
                    onChange={(e) =>
                      updateSettings({ basiszinsPct: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1E40AF]"
                  />
                  <p className="text-[11px] text-[#64748B] mt-1">{t.settings.basiszinsHint}</p>
                </div>

                <div>
                  <label
                    htmlFor="legalfactor-input"
                    className="block text-xs font-semibold text-[#334155] mb-1"
                  >
                    {t.settings.legalFactorLabel}
                  </label>
                  <input
                    id="legalfactor-input"
                    type="number"
                    step={0.05}
                    min={0}
                    max={1.5}
                    value={state.settings.legalFactor}
                    onChange={(e) =>
                      updateSettings({ legalFactor: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1E40AF]"
                  />
                </div>
              </div>

              {/* Freistellungsauftrag */}
              <div className="pt-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label
                      htmlFor="fsa-input"
                      className="text-xs font-semibold text-[#334155]"
                    >
                      {t.settings.fsaLabel}
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateSettings({ freistellungsauftragTotal: 1000 })}
                        className={`px-2 py-0.5 text-[11px] rounded border cursor-pointer transition-colors whitespace-nowrap ${
                          state.settings.freistellungsauftragTotal === 1000
                            ? 'bg-[#EFF6FF] border-[#1E40AF] text-[#1E40AF] font-semibold'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                        }`}
                      >
                        {t.settings.fsaSingle}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSettings({ freistellungsauftragTotal: 2000 })}
                        className={`px-2 py-0.5 text-[11px] rounded border cursor-pointer transition-colors whitespace-nowrap ${
                          state.settings.freistellungsauftragTotal === 2000
                            ? 'bg-[#EFF6FF] border-[#1E40AF] text-[#1E40AF] font-semibold'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                        }`}
                      >
                        {t.settings.fsaJoint}
                      </button>
                    </div>
                  </div>
                  <input
                    id="fsa-input"
                    type="number"
                    min={0}
                    step={50}
                    value={state.settings.freistellungsauftragTotal}
                    onChange={(e) =>
                      updateSettings({ freistellungsauftragTotal: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1E40AF]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="other-used-input"
                    className="block text-xs font-semibold text-[#334155] mb-1"
                  >
                    {t.settings.otherUsedLabel}
                  </label>
                  <input
                    id="other-used-input"
                    type="number"
                    min={0}
                    step={10}
                    value={state.settings.otherUsedAllowance}
                    onChange={(e) =>
                      updateSettings({ otherUsedAllowance: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1E40AF]"
                  />
                </div>
              </div>

              {/* Tax Rates & Loss Pot */}
              <div className="pt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="abg-input"
                      className="block text-xs font-semibold text-[#334155] mb-1"
                    >
                      {t.settings.abgRateLabel}
                    </label>
                    <input
                      id="abg-input"
                      type="number"
                      min={0}
                      max={50}
                      step={0.5}
                      value={state.settings.abgeltungsteuerPct}
                      onChange={(e) =>
                        updateSettings({ abgeltungsteuerPct: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="soli-input"
                      className="block text-xs font-semibold text-[#334155] mb-1"
                    >
                      {t.settings.soliRateLabel}
                    </label>
                    <input
                      id="soli-input"
                      type="number"
                      min={0}
                      max={20}
                      step={0.1}
                      value={state.settings.soliRatePct}
                      onChange={(e) =>
                        updateSettings({ soliRatePct: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#334155] mb-1.5">
                    {t.settings.kistLabel}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { rate: 0, label: t.settings.kistNone },
                      { rate: 8, label: t.settings.kist8 },
                      { rate: 9, label: t.settings.kist9 },
                    ].map((opt) => (
                      <button
                        key={opt.rate}
                        type="button"
                        onClick={() => updateSettings({ kirchensteuerRatePct: opt.rate })}
                        className={`px-2 py-2 text-[11px] font-medium rounded-lg border cursor-pointer transition-colors text-center ${
                          state.settings.kirchensteuerRatePct === opt.rate
                            ? 'bg-[#EFF6FF] border-[#1E40AF] text-[#1E40AF] font-semibold'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:border-[#94A3B8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="verlust-input"
                      className="block text-xs font-semibold text-[#334155] mb-1"
                    >
                      {t.settings.verlustLabel}
                    </label>
                    <input
                      id="verlust-input"
                      type="number"
                      min={0}
                      step={50}
                      value={state.settings.verlustverrechnungstopfAvailable}
                      onChange={(e) =>
                        updateSettings({
                          verlustverrechnungstopfAvailable: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="shock-input"
                      className="block text-xs font-semibold text-[#334155] mb-1"
                    >
                      {t.settings.shockLabel}
                    </label>
                    <input
                      id="shock-input"
                      type="number"
                      min={-2}
                      max={5}
                      step={0.25}
                      value={state.settings.basiszinsShockPct}
                      onChange={(e) =>
                        updateSettings({ basiszinsShockPct: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1E40AF]"
                    />
                  </div>
                </div>
              </div>

              {/* Local Notes */}
              <div className="pt-4">
                <label
                  htmlFor="notes-textarea"
                  className="block text-xs font-semibold text-[#334155] mb-1"
                >
                  {t.settings.notesLabel}
                </label>
                <textarea
                  id="notes-textarea"
                  rows={2}
                  value={state.notes}
                  onChange={(e) => setState((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder={t.settings.notesPlaceholder}
                  className="w-full px-3 py-2 text-xs text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#1E40AF]"
                />
                <p className="text-[11px] text-[#64748B] mt-1">{t.settings.privacyWarning}</p>
              </div>
            </div>
          </aside>

          {/* Right Column: KPIs, Chart & Sensitivity */}
          <div className="lg:col-span-8 space-y-6">
            {/* 4-Column KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
                <div className="text-xs font-medium text-[#64748B]">{t.kpis.vorabBrutto}</div>
                <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#1E40AF]">
                  {formatCurrency(summary.totalVorabpauschaleBrutto, lang)}
                </div>
                <div className="mt-2 text-[11px] text-[#475569] flex justify-between">
                  <span>{t.kpis.afterTeilfreistellung}</span>
                  <strong className="font-mono tabular-nums text-[#0F172A]">
                    {formatCurrency(summary.totalAfterTeilfreistellung, lang)}
                  </strong>
                </div>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
                <div className="text-xs font-medium text-[#64748B]">{t.kpis.fsaUsedFree}</div>
                <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#059669]">
                  {formatCurrency(summary.totalFreistellungsauftragApplied, lang)}
                </div>
                <div className="mt-2 text-[11px] text-[#475569] flex justify-between">
                  <span>{t.chart.fsaRemaining}</span>
                  <strong className="font-mono tabular-nums text-[#059669]">
                    {formatCurrency(summary.freistellungsauftragRemainingFree, lang)}
                  </strong>
                </div>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
                <div className="text-xs font-medium text-[#64748B]">{t.kpis.taxWithheld}</div>
                <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#0F172A]">
                  {formatCurrency(summary.totalEstimatedTaxWithheld, lang)}
                </div>
                <div className="mt-2 text-[11px] text-[#475569] flex justify-between">
                  <span>{t.kpis.effectiveRate}</span>
                  <strong className="font-mono tabular-nums text-[#0F172A]">
                    {formatPercent(summary.effectiveCombinedTaxRatePct, lang, 3)}
                  </strong>
                </div>
              </div>

              <div
                className={`bg-white rounded-xl p-4 border ${
                  cashRequiredPositive ? 'border-[#D97706]' : 'border-[#059669]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#64748B]">
                    {t.kpis.verrechnungskonto}
                  </span>
                  <span
                    className={`text-[11px] font-semibold ${
                      cashRequiredPositive ? 'text-[#D97706]' : 'text-[#059669]'
                    }`}
                  >
                    {cashRequiredPositive ? t.kpis.cashNeededBadge : t.kpis.zeroTaxBadge}
                  </span>
                </div>
                <div
                  className={`mt-1.5 text-xl font-bold font-mono tabular-nums ${
                    cashRequiredPositive ? 'text-[#D97706]' : 'text-[#059669]'
                  }`}
                >
                  {formatCurrency(summary.totalVerrechnungskontoCashRequired, lang)}
                </div>
                <div className="mt-2 text-[11px] text-[#475569] flex justify-between">
                  <span>{t.kpis.verlustUsed}</span>
                  <strong className="font-mono tabular-nums text-[#0F172A]">
                    {formatCurrency(summary.totalVerlustOffsetApplied, lang)}
                  </strong>
                </div>
              </div>
            </div>

            {/* Interactive SVG Chart */}
            <VorabChartSvg
              summary={summary}
              settings={state.settings}
              t={t}
              lang={lang}
            />

            {/* Sensitivity Matrix */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-[#0F172A]">
                  {t.sensitivity.title}
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">{t.sensitivity.subtitle}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[540px]">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold text-[#475569]">
                      <th className="py-2 pr-3">{t.sensitivity.scenarioCol}</th>
                      <th className="py-2 px-2 text-right">{t.sensitivity.basiszinsCol}</th>
                      <th className="py-2 px-2 text-right">{t.sensitivity.vorabBruttoCol}</th>
                      <th className="py-2 px-2 text-right">{t.sensitivity.afterTfCol}</th>
                      <th className="py-2 px-2 text-right">{t.sensitivity.taxableCol}</th>
                      <th className="py-2 pl-2 text-right">{t.sensitivity.cashCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-xs">
                    {sensitivity.map((row) => (
                      <tr key={row.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 pr-3 font-medium text-[#0F172A]">
                          {t.sensitivity.rows[row.id]}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums text-[#475569]">
                          {formatPercent(row.basiszinsPct, lang)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums text-[#1E40AF]">
                          {formatCurrency(row.totalVorabpauschaleBrutto, lang)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums text-[#334155]">
                          {formatCurrency(row.totalAfterTeilfreistellung, lang)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums text-[#334155]">
                          {formatCurrency(row.totalTaxableBase, lang)}
                        </td>
                        <td
                          className={`py-2.5 pl-2 text-right font-mono tabular-nums font-semibold ${
                            row.totalVerrechnungskontoCashRequired > 0.005
                              ? 'text-[#D97706]'
                              : 'text-[#059669]'
                          }`}
                        >
                          {formatCurrency(row.totalVerrechnungskontoCashRequired, lang)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width Position Table */}
        <PositionsTable
          positions={state.positions}
          computed={simulation.positions}
          summary={summary}
          t={t}
          lang={lang}
          onUpdatePosition={updatePosition}
          onAddPosition={addPosition}
          onDuplicatePosition={duplicatePosition}
          onRemovePosition={removePosition}
          onLoadSample={() => applyPreset('aktien_30')}
        />

        {/* Static Architectural Schema SVG */}
        <DeVorabCueSvg t={t} />

        {/* Programmatic Scenarios Section */}
        <section id="scenarios" className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-[#0F172A]">{t.scenariosSection.title}</h2>
            <p className="text-xs text-[#64748B] mt-0.5">{t.scenariosSection.subtitle}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PRESET_ORDER.map((presetId) => {
              const p = t.presets[presetId];
              const isActive = state.activePreset === presetId;
              return (
                <div
                  key={presetId}
                  className="border border-[#E2E8F0] rounded-lg p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#0F172A]">{p.label}</h3>
                      <span className="text-[11px] font-mono text-[#64748B]">
                        #preset={presetId}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                      {p.stepByStep}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9]">
                    <span className="text-[11px] font-mono tabular-nums text-[#64748B]">
                      {p.summary}
                    </span>
                    <button
                      type="button"
                      onClick={() => applyPreset(presetId)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#ECFDF5] text-[#059669]'
                          : 'bg-[#EFF6FF] text-[#1E40AF] hover:bg-[#DBEAFE]'
                      }`}
                    >
                      {isActive ? t.scenariosSection.activeLabel : t.scenariosSection.loadBtn}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Editorial SEO Guide & FAQ */}
        <article id="guide" className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-8">
          <div className="space-y-8 divide-y divide-[#F1F5F9]">
            {t.editorial.sections.map((section, idx) => (
              <section key={section.h2} className={idx > 0 ? 'pt-8' : ''}>
                <h2 className="text-xl font-bold text-[#0F172A]">{section.h2}</h2>
                <p className="mt-2 text-sm text-[#475569] leading-relaxed max-w-4xl">
                  {section.intro}
                </p>
                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {section.blocks.map((block) => (
                    <div key={block.h3}>
                      <h3 className="text-sm font-semibold text-[#0F172A]">{block.h3}</h3>
                      <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
                        {block.body}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Interactive FAQ Accordion */}
          <section className="pt-8 border-t border-[#E2E8F0]">
            <h2 className="text-xl font-bold text-[#0F172A] mb-4">{t.editorial.faqTitle}</h2>
            <div className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
              {t.editorial.faqs.map((faq) => (
                <details key={faq.q} className="group py-3.5">
                  <summary className="flex items-center justify-between gap-4 text-sm font-semibold text-[#0F172A] cursor-pointer list-none">
                    <span>{faq.q}</span>
                    <ChevronDown
                      className="w-4 h-4 text-[#64748B] shrink-0 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-2 text-sm text-[#475569] leading-relaxed pr-6">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* Transparent Educational Disclaimer */}
          <section className="pt-6 border-t border-[#E2E8F0]">
            <h2 className="text-xs font-semibold text-[#334155] mb-1.5">
              {t.editorial.disclaimerTitle}
            </h2>
            <p className="text-xs text-[#64748B] leading-relaxed">{t.editorial.disclaimerBody}</p>
          </section>
        </article>
      </main>

      <footer className="no-print border-t border-[#E2E8F0] bg-white mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
          <span>{t.footer.copyright}</span>
          <span>{t.footer.localOnly}</span>
        </div>
      </footer>

      {/* Printable A4 Archival View */}
      <PrintSummary
        sim={simulation}
        settings={state.settings}
        notes={state.notes}
        t={t}
        lang={lang}
      />
    </div>
  );
}
