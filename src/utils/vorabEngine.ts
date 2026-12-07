export type FundCategory = 'equity_30' | 'mixed_15' | 'other_0' | 'custom';

export type PresetId = 'aktien_30' | 'unterjaehrig' | 'zusammen_2000' | 'basiszins_sens';

export interface EtfPosition {
  id: string;
  name: string;
  category: FundCategory;
  partialExemptionPct: number;
  startValue: number;
  endValue: number;
  distributions: number;
  purchaseMonth: number;
}

export interface TaxSettings {
  basiszinsPct: number;
  legalFactor: number;
  freistellungsauftragTotal: number;
  otherUsedAllowance: number;
  kirchensteuerRatePct: number;
  soliRatePct: number;
  abgeltungsteuerPct: number;
  verlustverrechnungstopfAvailable: number;
  basiszinsShockPct: number;
}

export interface PersistedState {
  activePreset: PresetId | null;
  settings: TaxSettings;
  positions: EtfPosition[];
  notes: string;
}

export interface PositionCalculation {
  id: string;
  name: string;
  category: FundCategory;
  partialExemptionPct: number;
  startValue: number;
  endValue: number;
  distributions: number;
  purchaseMonth: number;
  monthsHeld: number;
  prorationFactor: number;
  basisertragFullYear: number;
  basisertrag: number;
  actualGain: number;
  vorabpauschaleBeforePartialExemption: number;
  teilfreistellungAmount: number;
  vorabpauschaleAfterTeilfreistellung: number;
  verlustOffsetApplied: number;
  freistellungsauftragApplied: number;
  taxableBaseAfterAllowance: number;
  abgeltungsteuerAmount: number;
  soliAmount: number;
  kirchensteuerAmount: number;
  estimatedTaxWithheld: number;
  verrechnungskontoCashRequired: number;
  isZeroDueToMarketOrDistributions: boolean;
}

export interface PortfolioSummary {
  totalStartValue: number;
  totalEndValue: number;
  totalDistributions: number;
  totalActualGain: number;
  totalBasisertrag: number;
  totalVorabpauschaleBrutto: number;
  totalTeilfreistellungAmount: number;
  totalAfterTeilfreistellung: number;
  totalVerlustOffsetApplied: number;
  verlustverrechnungstopfRemaining: number;
  freistellungsauftragAvailableBeforeVorab: number;
  totalFreistellungsauftragApplied: number;
  freistellungsauftragRemainingFree: number;
  totalTaxableBase: number;
  totalAbgeltungsteuer: number;
  totalSoli: number;
  totalKirchensteuer: number;
  totalEstimatedTaxWithheld: number;
  totalVerrechnungskontoCashRequired: number;
  effectiveCombinedTaxRatePct: number;
}

export interface SensitivityScenario {
  id: 'current' | 'shock' | 'flat' | 'drop_10';
  basiszinsPct: number;
  totalVorabpauschaleBrutto: number;
  totalAfterTeilfreistellung: number;
  totalFreistellungsauftragApplied: number;
  totalTaxableBase: number;
  totalVerrechnungskontoCashRequired: number;
}

export interface SimulationOutput {
  positions: PositionCalculation[];
  summary: PortfolioSummary;
  sensitivity: SensitivityScenario[];
}

export function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function getDefaultPartialExemption(category: FundCategory): number {
  switch (category) {
    case 'equity_30':
      return 30;
    case 'mixed_15':
      return 15;
    case 'other_0':
      return 0;
    case 'custom':
      return 30;
  }
}

export function getEffectiveTaxRates(settings: TaxSettings) {
  const abgNominal = clamp(settings.abgeltungsteuerPct, 0, 50) / 100;
  const soliRate = clamp(settings.soliRatePct, 0, 20) / 100;
  const kistRate = clamp(settings.kirchensteuerRatePct, 0, 15) / 100;

  // German § 32d Abs. 1 EStG statutory Kirchensteuer reduction formula:
  // e_AbgSt = abgNominal / (1 + abgNominal * kistRate)
  const effectiveAbgRate = abgNominal > 0 ? abgNominal / (1 + abgNominal * kistRate) : 0;
  const effectiveSoliRate = effectiveAbgRate * soliRate;
  const effectiveKistRate = effectiveAbgRate * kistRate;
  const effectiveCombinedRate = effectiveAbgRate + effectiveSoliRate + effectiveKistRate;

  return {
    effectiveAbgRate,
    effectiveSoliRate,
    effectiveKistRate,
    effectiveCombinedRate,
  };
}

function runCoreCalculation(
  positions: EtfPosition[],
  settings: TaxSettings
): { positions: PositionCalculation[]; summary: PortfolioSummary } {
  const basiszins = Math.max(0, Number.isFinite(settings.basiszinsPct) ? settings.basiszinsPct : 0) / 100;
  const legalFactor = clamp(settings.legalFactor, 0, 2);
  const fsaTotal = Math.max(0, Number.isFinite(settings.freistellungsauftragTotal) ? settings.freistellungsauftragTotal : 0);
  const otherUsed = Math.max(0, Number.isFinite(settings.otherUsedAllowance) ? settings.otherUsedAllowance : 0);
  const initialRemainingFsa = Math.max(0, fsaTotal - otherUsed);
  const initialVerlustTopf = Math.max(
    0,
    Number.isFinite(settings.verlustverrechnungstopfAvailable) ? settings.verlustverrechnungstopfAvailable : 0
  );

  let remainingVerlustTopf = initialVerlustTopf;
  let remainingFsa = initialRemainingFsa;

  const {
    effectiveAbgRate,
    effectiveSoliRate,
    effectiveKistRate,
    effectiveCombinedRate,
  } = getEffectiveTaxRates(settings);

  const computedPositions: PositionCalculation[] = positions.map((pos) => {
    const startValue = Math.max(0, Number.isFinite(pos.startValue) ? pos.startValue : 0);
    const endValue = Math.max(0, Number.isFinite(pos.endValue) ? pos.endValue : 0);
    const distributions = Math.max(0, Number.isFinite(pos.distributions) ? pos.distributions : 0);
    const purchaseMonth = Math.round(clamp(pos.purchaseMonth, 1, 12));
    const monthsHeld = 13 - purchaseMonth; // InvStG § 18 Abs. 2: reduced by 1/12 for each full month preceding purchase month
    const prorationFactor = monthsHeld / 12;
    const partialExemptionPct = clamp(pos.partialExemptionPct, 0, 100);

    const basisertragFullYear = Math.max(0, startValue * basiszins * legalFactor);
    const basisertrag = basisertragFullYear * prorationFactor;
    const actualGain = endValue - startValue + distributions;

    const vorabpauschaleBeforePartialExemption = Math.max(
      0,
      Math.min(basisertrag, actualGain) - distributions
    );

    const teilfreistellungAmount = vorabpauschaleBeforePartialExemption * (partialExemptionPct / 100);
    const vorabpauschaleAfterTeilfreistellung =
      vorabpauschaleBeforePartialExemption - teilfreistellungAmount;

    const verlustOffsetApplied = Math.min(vorabpauschaleAfterTeilfreistellung, remainingVerlustTopf);
    remainingVerlustTopf -= verlustOffsetApplied;

    const afterVerlust = Math.max(0, vorabpauschaleAfterTeilfreistellung - verlustOffsetApplied);
    const freistellungsauftragApplied = Math.min(afterVerlust, remainingFsa);
    remainingFsa -= freistellungsauftragApplied;

    const taxableBaseAfterAllowance = Math.max(0, afterVerlust - freistellungsauftragApplied);
    const abgeltungsteuerAmount = taxableBaseAfterAllowance * effectiveAbgRate;
    const soliAmount = taxableBaseAfterAllowance * effectiveSoliRate;
    const kirchensteuerAmount = taxableBaseAfterAllowance * effectiveKistRate;
    const estimatedTaxWithheld = abgeltungsteuerAmount + soliAmount + kirchensteuerAmount;

    return {
      id: pos.id,
      name: pos.name,
      category: pos.category,
      partialExemptionPct,
      startValue,
      endValue,
      distributions,
      purchaseMonth,
      monthsHeld,
      prorationFactor,
      basisertragFullYear,
      basisertrag,
      actualGain,
      vorabpauschaleBeforePartialExemption,
      teilfreistellungAmount,
      vorabpauschaleAfterTeilfreistellung,
      verlustOffsetApplied,
      freistellungsauftragApplied,
      taxableBaseAfterAllowance,
      abgeltungsteuerAmount,
      soliAmount,
      kirchensteuerAmount,
      estimatedTaxWithheld,
      verrechnungskontoCashRequired: estimatedTaxWithheld,
      isZeroDueToMarketOrDistributions: vorabpauschaleBeforePartialExemption <= 0.005,
    };
  });

  const summary: PortfolioSummary = computedPositions.reduce<PortfolioSummary>(
    (acc, item) => {
      acc.totalStartValue += item.startValue;
      acc.totalEndValue += item.endValue;
      acc.totalDistributions += item.distributions;
      acc.totalActualGain += item.actualGain;
      acc.totalBasisertrag += item.basisertrag;
      acc.totalVorabpauschaleBrutto += item.vorabpauschaleBeforePartialExemption;
      acc.totalTeilfreistellungAmount += item.teilfreistellungAmount;
      acc.totalAfterTeilfreistellung += item.vorabpauschaleAfterTeilfreistellung;
      acc.totalVerlustOffsetApplied += item.verlustOffsetApplied;
      acc.totalFreistellungsauftragApplied += item.freistellungsauftragApplied;
      acc.totalTaxableBase += item.taxableBaseAfterAllowance;
      acc.totalAbgeltungsteuer += item.abgeltungsteuerAmount;
      acc.totalSoli += item.soliAmount;
      acc.totalKirchensteuer += item.kirchensteuerAmount;
      acc.totalEstimatedTaxWithheld += item.estimatedTaxWithheld;
      acc.totalVerrechnungskontoCashRequired += item.verrechnungskontoCashRequired;
      return acc;
    },
    {
      totalStartValue: 0,
      totalEndValue: 0,
      totalDistributions: 0,
      totalActualGain: 0,
      totalBasisertrag: 0,
      totalVorabpauschaleBrutto: 0,
      totalTeilfreistellungAmount: 0,
      totalAfterTeilfreistellung: 0,
      totalVerlustOffsetApplied: 0,
      verlustverrechnungstopfRemaining: remainingVerlustTopf,
      freistellungsauftragAvailableBeforeVorab: initialRemainingFsa,
      totalFreistellungsauftragApplied: 0,
      freistellungsauftragRemainingFree: remainingFsa,
      totalTaxableBase: 0,
      totalAbgeltungsteuer: 0,
      totalSoli: 0,
      totalKirchensteuer: 0,
      totalEstimatedTaxWithheld: 0,
      totalVerrechnungskontoCashRequired: 0,
      effectiveCombinedTaxRatePct: effectiveCombinedRate * 100,
    }
  );

  return { positions: computedPositions, summary };
}

export function simulatePortfolio(
  positions: EtfPosition[],
  settings: TaxSettings
): SimulationOutput {
  const base = runCoreCalculation(positions, settings);

  const shockBasiszins = Math.max(0, settings.basiszinsPct + settings.basiszinsShockPct);
  const shockRun = runCoreCalculation(positions, {
    ...settings,
    basiszinsPct: shockBasiszins,
  });

  const flatPositions = positions.map((p) => ({
    ...p,
    endValue: p.startValue,
    distributions: 0,
  }));
  const flatRun = runCoreCalculation(flatPositions, settings);

  const dropPositions = positions.map((p) => ({
    ...p,
    endValue: Math.round(p.startValue * 0.9 * 100) / 100,
    distributions: 0,
  }));
  const dropRun = runCoreCalculation(dropPositions, settings);

  const sensitivity: SensitivityScenario[] = [
    {
      id: 'current',
      basiszinsPct: settings.basiszinsPct,
      totalVorabpauschaleBrutto: base.summary.totalVorabpauschaleBrutto,
      totalAfterTeilfreistellung: base.summary.totalAfterTeilfreistellung,
      totalFreistellungsauftragApplied: base.summary.totalFreistellungsauftragApplied,
      totalTaxableBase: base.summary.totalTaxableBase,
      totalVerrechnungskontoCashRequired: base.summary.totalVerrechnungskontoCashRequired,
    },
    {
      id: 'shock',
      basiszinsPct: shockBasiszins,
      totalVorabpauschaleBrutto: shockRun.summary.totalVorabpauschaleBrutto,
      totalAfterTeilfreistellung: shockRun.summary.totalAfterTeilfreistellung,
      totalFreistellungsauftragApplied: shockRun.summary.totalFreistellungsauftragApplied,
      totalTaxableBase: shockRun.summary.totalTaxableBase,
      totalVerrechnungskontoCashRequired: shockRun.summary.totalVerrechnungskontoCashRequired,
    },
    {
      id: 'flat',
      basiszinsPct: settings.basiszinsPct,
      totalVorabpauschaleBrutto: flatRun.summary.totalVorabpauschaleBrutto,
      totalAfterTeilfreistellung: flatRun.summary.totalAfterTeilfreistellung,
      totalFreistellungsauftragApplied: flatRun.summary.totalFreistellungsauftragApplied,
      totalTaxableBase: flatRun.summary.totalTaxableBase,
      totalVerrechnungskontoCashRequired: flatRun.summary.totalVerrechnungskontoCashRequired,
    },
    {
      id: 'drop_10',
      basiszinsPct: settings.basiszinsPct,
      totalVorabpauschaleBrutto: dropRun.summary.totalVorabpauschaleBrutto,
      totalAfterTeilfreistellung: dropRun.summary.totalAfterTeilfreistellung,
      totalFreistellungsauftragApplied: dropRun.summary.totalFreistellungsauftragApplied,
      totalTaxableBase: dropRun.summary.totalTaxableBase,
      totalVerrechnungskontoCashRequired: dropRun.summary.totalVerrechnungskontoCashRequired,
    },
  ];

  return {
    positions: base.positions,
    summary: base.summary,
    sensitivity,
  };
}

export const PRESET_CONFIGS: Record<PresetId, PersistedState> = {
  aktien_30: {
    activePreset: 'aktien_30',
    settings: {
      basiszinsPct: 2.53,
      legalFactor: 0.7,
      freistellungsauftragTotal: 1000,
      otherUsedAllowance: 150,
      kirchensteuerRatePct: 0,
      soliRatePct: 5.5,
      abgeltungsteuerPct: 25,
      verlustverrechnungstopfAvailable: 0,
      basiszinsShockPct: 1.0,
    },
    positions: [
      {
        id: 'pos-msci-world',
        name: 'MSCI World Core Acc (Thesaurierend)',
        category: 'equity_30',
        partialExemptionPct: 30,
        startValue: 85000,
        endValue: 94000,
        distributions: 0,
        purchaseMonth: 1,
      },
      {
        id: 'pos-msci-em',
        name: 'MSCI EM IMI Acc ETF',
        category: 'equity_30',
        partialExemptionPct: 30,
        startValue: 22000,
        endValue: 24100,
        distributions: 0,
        purchaseMonth: 1,
      },
    ],
    notes: 'Jahresplanung Vorabpauschale – Depot Liquide halten vor Abbuchung im Januar.',
  },
  unterjaehrig: {
    activePreset: 'unterjaehrig',
    settings: {
      basiszinsPct: 2.53,
      legalFactor: 0.7,
      freistellungsauftragTotal: 1000,
      otherUsedAllowance: 0,
      kirchensteuerRatePct: 9,
      soliRatePct: 5.5,
      abgeltungsteuerPct: 25,
      verlustverrechnungstopfAvailable: 0,
      basiszinsShockPct: 1.0,
    },
    positions: [
      {
        id: 'pos-all-world-jul',
        name: 'FTSE All-World Acc (Kauf Monat 7 · 6/12)',
        category: 'equity_30',
        partialExemptionPct: 30,
        startValue: 60000,
        endValue: 64200,
        distributions: 0,
        purchaseMonth: 7,
      },
      {
        id: 'pos-sp500-jan',
        name: 'S&P 500 Acc (Altbestand Monat 1 · 12/12)',
        category: 'equity_30',
        partialExemptionPct: 30,
        startValue: 40000,
        endValue: 44800,
        distributions: 0,
        purchaseMonth: 1,
      },
    ],
    notes: 'Unterjähriger Einmalkauf im Juli (6/12 Anteile) inkl. 9 % Kirchensteuer.',
  },
  zusammen_2000: {
    activePreset: 'zusammen_2000',
    settings: {
      basiszinsPct: 2.53,
      legalFactor: 0.7,
      freistellungsauftragTotal: 2000,
      otherUsedAllowance: 320,
      kirchensteuerRatePct: 0,
      soliRatePct: 5.5,
      abgeltungsteuerPct: 25,
      verlustverrechnungstopfAvailable: 0,
      basiszinsShockPct: 0.75,
    },
    positions: [
      {
        id: 'pos-global-eq',
        name: 'Global Equity Multi-Factor Acc',
        category: 'equity_30',
        partialExemptionPct: 30,
        startValue: 120000,
        endValue: 131400,
        distributions: 0,
        purchaseMonth: 1,
      },
      {
        id: 'pos-mixed-60',
        name: 'Multi-Asset 60% Mischfonds ETF',
        category: 'mixed_15',
        partialExemptionPct: 15,
        startValue: 45000,
        endValue: 47800,
        distributions: 420,
        purchaseMonth: 1,
      },
      {
        id: 'pos-geldmarkt',
        name: 'EUR Overnight Geldmarkt ETF',
        category: 'other_0',
        partialExemptionPct: 0,
        startValue: 25000,
        endValue: 25780,
        distributions: 0,
        purchaseMonth: 4,
      },
    ],
    notes: 'Gemeinsamer Freistellungsauftrag (2.000 € Zusammenveranlagung), abzgl. 320 € Tagesgeld.',
  },
  basiszins_sens: {
    activePreset: 'basiszins_sens',
    settings: {
      basiszinsPct: 3.2,
      legalFactor: 0.7,
      freistellungsauftragTotal: 1000,
      otherUsedAllowance: 0,
      kirchensteuerRatePct: 8,
      soliRatePct: 5.5,
      abgeltungsteuerPct: 25,
      verlustverrechnungstopfAvailable: 250,
      basiszinsShockPct: 1.0,
    },
    positions: [
      {
        id: 'pos-acwi-high',
        name: 'MSCI ACWI Acc (Sensitivität Basiszins)',
        category: 'equity_30',
        partialExemptionPct: 30,
        startValue: 110000,
        endValue: 118500,
        distributions: 0,
        purchaseMonth: 1,
      },
      {
        id: 'pos-stoxx-dist',
        name: 'Euro Stoxx 50 Dist (Ausschüttend)',
        category: 'equity_30',
        partialExemptionPct: 30,
        startValue: 30000,
        endValue: 31800,
        distributions: 880,
        purchaseMonth: 1,
      },
    ],
    notes: 'Stresstest bei höherem Basiszins (3,20 % + 1,00 %-Schock) & 250 € Verlustverrechnungstopf.',
  },
};

export function encodeStateToHash(state: PersistedState): string {
  try {
    const compact = {
      p: state.activePreset,
      s: state.settings,
      pos: state.positions,
      n: state.notes,
    };
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeStateFromHash(encoded: string): PersistedState | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const base64 = padded + '='.repeat(padLen);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.pos) || !parsed.s) {
      return null;
    }
    const baseSettings = PRESET_CONFIGS.aktien_30.settings;
    return {
      activePreset: parsed.p ?? null,
      settings: {
        basiszinsPct: Number(parsed.s.basiszinsPct ?? baseSettings.basiszinsPct),
        legalFactor: Number(parsed.s.legalFactor ?? baseSettings.legalFactor),
        freistellungsauftragTotal: Number(parsed.s.freistellungsauftragTotal ?? baseSettings.freistellungsauftragTotal),
        otherUsedAllowance: Number(parsed.s.otherUsedAllowance ?? baseSettings.otherUsedAllowance),
        kirchensteuerRatePct: Number(parsed.s.kirchensteuerRatePct ?? baseSettings.kirchensteuerRatePct),
        soliRatePct: Number(parsed.s.soliRatePct ?? baseSettings.soliRatePct),
        abgeltungsteuerPct: Number(parsed.s.abgeltungsteuerPct ?? baseSettings.abgeltungsteuerPct),
        verlustverrechnungstopfAvailable: Number(
          parsed.s.verlustverrechnungstopfAvailable ?? baseSettings.verlustverrechnungstopfAvailable
        ),
        basiszinsShockPct: Number(parsed.s.basiszinsShockPct ?? baseSettings.basiszinsShockPct),
      },
      positions: parsed.pos.map((item: Partial<EtfPosition>, idx: number) => ({
        id: String(item.id || `pos-${idx + 1}`),
        name: String(item.name || `ETF ${idx + 1}`),
        category: (item.category as FundCategory) || 'equity_30',
        partialExemptionPct: Number(item.partialExemptionPct ?? 30),
        startValue: Number(item.startValue ?? 0),
        endValue: Number(item.endValue ?? 0),
        distributions: Number(item.distributions ?? 0),
        purchaseMonth: Number(item.purchaseMonth ?? 1),
      })),
      notes: typeof parsed.n === 'string' ? parsed.n : '',
    };
  } catch {
    return null;
  }
}

export function buildCsvReport(sim: SimulationOutput): string {
  const header = [
    'Position',
    'Category',
    'Teilfreistellung (%)',
    'Purchase Month',
    'Months Held',
    'Start Value (EUR)',
    'Year-End Value (EUR)',
    'Distributions (EUR)',
    'Actual Gain (EUR)',
    'Basisertrag (EUR)',
    'Vorabpauschale Brutto (EUR)',
    'Nach Teilfreistellung (EUR)',
    'Verlusttopf Offset (EUR)',
    'Freistellungsauftrag Used (EUR)',
    'Taxable Base (EUR)',
    'Estimated Tax / Verrechnungskonto Cash (EUR)',
  ];

  const escapeCsv = (v: string | number) => {
    const str = String(v);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = sim.positions.map((p) =>
    [
      p.name,
      p.category,
      p.partialExemptionPct.toFixed(2),
      p.purchaseMonth,
      `${p.monthsHeld}/12`,
      p.startValue.toFixed(2),
      p.endValue.toFixed(2),
      p.distributions.toFixed(2),
      p.actualGain.toFixed(2),
      p.basisertrag.toFixed(2),
      p.vorabpauschaleBeforePartialExemption.toFixed(2),
      p.vorabpauschaleAfterTeilfreistellung.toFixed(2),
      p.verlustOffsetApplied.toFixed(2),
      p.freistellungsauftragApplied.toFixed(2),
      p.taxableBaseAfterAllowance.toFixed(2),
      p.verrechnungskontoCashRequired.toFixed(2),
    ].map(escapeCsv)
  );

  const s = sim.summary;
  rows.push(
    [
      'TOTAL PORTFOLIO',
      '-',
      '-',
      '-',
      '-',
      s.totalStartValue.toFixed(2),
      s.totalEndValue.toFixed(2),
      s.totalDistributions.toFixed(2),
      s.totalActualGain.toFixed(2),
      s.totalBasisertrag.toFixed(2),
      s.totalVorabpauschaleBrutto.toFixed(2),
      s.totalAfterTeilfreistellung.toFixed(2),
      s.totalVerlustOffsetApplied.toFixed(2),
      s.totalFreistellungsauftragApplied.toFixed(2),
      s.totalTaxableBase.toFixed(2),
      s.totalVerrechnungskontoCashRequired.toFixed(2),
    ].map(escapeCsv)
  );

  return [header.map(escapeCsv).join(','), ...rows.map((r) => r.join(','))].join('\n');
}
