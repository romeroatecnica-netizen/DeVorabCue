import { LangCode } from '../config/seo';
import { PresetId } from '../utils/vorabEngine';

export interface GuideSection {
  h2: string;
  intro: string;
  blocks: Array<{ h3: string; body: string }>;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface TranslationBundle {
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  nav: {
    calculator: string;
    positions: string;
    scenarios: string;
    guide: string;
  };
  hero: {
    title: string;
    subtitle: string;
    privacyLine: string;
  };
  actions: {
    exportCsv: string;
    exportJson: string;
    importJson: string;
    copyLink: string;
    copied: string;
    shareWhatsapp: string;
    printA4: string;
    reset: string;
    addPosition: string;
    loadSample: string;
    remove: string;
    duplicate: string;
  };
  presets: Record<
    PresetId,
    {
      label: string;
      summary: string;
      stepByStep: string;
    }
  >;
  settings: {
    heading: string;
    basiszinsLabel: string;
    basiszinsHint: string;
    legalFactorLabel: string;
    fsaLabel: string;
    fsaSingle: string;
    fsaJoint: string;
    otherUsedLabel: string;
    abgRateLabel: string;
    soliRateLabel: string;
    kistLabel: string;
    kistNone: string;
    kist8: string;
    kist9: string;
    verlustLabel: string;
    shockLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    privacyWarning: string;
  };
  kpis: {
    vorabBrutto: string;
    afterTeilfreistellung: string;
    fsaUsedFree: string;
    taxWithheld: string;
    verrechnungskonto: string;
    coveredByFsa: string;
    cashNeededBadge: string;
    zeroTaxBadge: string;
    effectiveRate: string;
    verlustUsed: string;
  };
  chart: {
    title: string;
    subtitle: string;
    basisertrag: string;
    actualGain: string;
    vorabBrutto: string;
    afterTf: string;
    taxableBase: string;
    cashRequired: string;
    fsaBarTitle: string;
    fsaUsedHere: string;
    fsaUsedOther: string;
    fsaRemaining: string;
    schemaTitle: string;
    schemaSubtitle: string;
  };
  sensitivity: {
    title: string;
    subtitle: string;
    scenarioCol: string;
    basiszinsCol: string;
    vorabBruttoCol: string;
    afterTfCol: string;
    taxableCol: string;
    cashCol: string;
    rows: {
      current: string;
      shock: string;
      flat: string;
      drop_10: string;
    };
  };
  table: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    cols: {
      position: string;
      category: string;
      teilfreistellung: string;
      startValue: string;
      endValue: string;
      distributions: string;
      purchaseMonth: string;
      basisertrag: string;
      actualGain: string;
      vorabBrutto: string;
      afterTf: string;
      offsets: string;
      cashNeeded: string;
      actions: string;
    };
    categories: {
      equity_30: string;
      mixed_15: string;
      other_0: string;
      custom: string;
    };
    months: string[];
    totalRow: string;
  };
  scenariosSection: {
    title: string;
    subtitle: string;
    loadBtn: string;
    activeLabel: string;
  };
  editorial: {
    sections: GuideSection[];
    faqTitle: string;
    faqs: FaqItem[];
    disclaimerTitle: string;
    disclaimerBody: string;
  };
  print: {
    title: string;
    generatedOn: string;
    brokerNote: string;
    parametersHeading: string;
  };
  footer: {
    copyright: string;
    localOnly: string;
  };
}

const EN_BUNDLE: TranslationBundle = {
  seo: {
    title: 'DeVorabCue — Vorabpauschale ETF Calculator & Cash Buffer',
    description:
      'Calculate Vorabpauschale for accumulating ETFs in Germany: Basiszins, Basisertrag (0.7), 30% Teilfreistellung, Freistellungsauftrag & Verrechnungskonto cash buffer.',
    keywords:
      'vorabpauschale accumulating etf calculator germany basiszins teilfreistellung freistellungsauftrag cash buffer csv print',
  },
  nav: {
    calculator: 'Calculator',
    positions: 'Positions',
    scenarios: 'Scenarios',
    guide: 'Tax Guide',
  },
  hero: {
    title: 'Vorabpauschale & Verrechnungskonto Liquidity Simulator for ETFs in Germany',
    subtitle:
      'Position-by-position InvStG calculation covering Basiszins, Basisertrag (0.7), Teilfreistellung, Freistellungsauftrag, Kirchensteuer, Verlustverrechnungstopf, and exact January Verrechnungskonto cash needed.',
    privacyLine: '100% browser-side · Zero server uploads · No Steuer-ID, IBAN, or brokerage credentials requested',
  },
  actions: {
    exportCsv: 'Export CSV',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    copyLink: 'Copy Share Link',
    copied: 'Link Copied',
    shareWhatsapp: 'WhatsApp',
    printA4: 'Print A4 Summary',
    reset: 'Reset',
    addPosition: 'Add ETF Position',
    loadSample: 'Load Sample Portfolio',
    remove: 'Remove',
    duplicate: 'Duplicate',
  },
  presets: {
    aktien_30: {
      label: 'Equity ETF 30% Teilfreistellung',
      summary: '€85k Start -> €94k End · Basiszins 2.53% · €1,000 FSA',
      stepByStep:
        'Models two accumulating equity ETFs held all 12 months with 30% Teilfreistellung and €150 of the €1,000 Sparer-Pauschbetrag already used elsewhere.',
    },
    unterjaehrig: {
      label: 'Mid-Year Purchases (Prorated)',
      summary: 'July Buy (6/12 Months) + Jan Holding · 9% KiSt',
      stepByStep:
        'Shows how a mid-year lump-sum ETF purchase in month 7 is prorated to 6/12 months under § 18 InvStG alongside a full-year position and 9% Kirchensteuer.',
    },
    zusammen_2000: {
      label: 'Joint Assessment (€2,000 FSA)',
      summary: '€2,000 Sparer-Pauschbetrag · Mixed & Money Market ETFs',
      stepByStep:
        'Allocates a €2,000 joint Freistellungsauftrag across equity (30%), mixed (15% with distributions), and money market (0%) ETFs.',
    },
    basiszins_sens: {
      label: 'Basiszins Hike & Loss Offset',
      summary: '3.20% Basiszins + 1.0% Shock · €250 Verlusttopf · 8% KiSt',
      stepByStep:
        'Stress-tests higher Bundesbank Basiszins rates, 8% church tax, €880 distributing ETF payout offset, and €250 general loss pot.',
    },
  },
  settings: {
    heading: 'Tax & Liquidity Parameters',
    basiszinsLabel: 'Basiszins (%)',
    basiszinsHint: 'Official Bundesbank reference rate (e.g. 2.29% for 2024, 2.53% for 2025, 3.20% for 2026)',
    legalFactorLabel: 'Statutory Factor',
    fsaLabel: 'Freistellungsauftrag / Sparer-Pauschbetrag (€)',
    fsaSingle: 'Single €1,000',
    fsaJoint: 'Joint €2,000',
    otherUsedLabel: 'Allowance Used Elsewhere (€)',
    abgRateLabel: 'Abgeltungsteuer (%)',
    soliRateLabel: 'Solidaritätszuschlag (%)',
    kistLabel: 'Kirchensteuer (Church Tax)',
    kistNone: '0% (None)',
    kist8: '8% (BW / BY)',
    kist9: '9% (Other States)',
    verlustLabel: 'General Verlustverrechnungstopf (€)',
    shockLabel: 'Basiszins Sensitivity Shock (pp)',
    notesLabel: 'Local Broker Archive Notes',
    notesPlaceholder: 'Optional notes for your A4 printout (do not enter Steuer-ID, IBAN, or account numbers).',
    privacyWarning: 'Never enter Steuer-ID, Steuernummer, IBAN, or real brokerage account numbers.',
  },
  kpis: {
    vorabBrutto: 'Vorabpauschale (Gross)',
    afterTeilfreistellung: 'After Teilfreistellung',
    fsaUsedFree: 'Freistellungsauftrag Used / Free',
    taxWithheld: 'Estimated Tax (incl. Soli & KiSt)',
    verrechnungskonto: 'Verrechnungskonto Cash Needed',
    coveredByFsa: 'Covered by FSA / Losses',
    cashNeededBadge: 'Fund Account',
    zeroTaxBadge: 'Zero Debit',
    effectiveRate: 'Combined Tax Rate',
    verlustUsed: 'Loss Pot Applied',
  },
  chart: {
    title: 'Portfolio Waterfall & Verrechnungskonto Liquidity',
    subtitle: 'Deterministic breakdown from Basisertrag to net January cash debit',
    basisertrag: 'Basisertrag (Prorated)',
    actualGain: 'Actual Gain + Dist.',
    vorabBrutto: 'Vorabpauschale Gross',
    afterTf: 'After Teilfreistellung',
    taxableBase: 'Taxable Base',
    cashRequired: 'Cash Buffer Needed',
    fsaBarTitle: 'Freistellungsauftrag Utilization',
    fsaUsedHere: 'Used by Vorabpauschale',
    fsaUsedOther: 'Used Elsewhere',
    fsaRemaining: 'Remaining Free',
    schemaTitle: 'Static InvStG § 18 Calculation Flow',
    schemaSubtitle: 'How German brokers determine your January/February Vorabpauschale debit',
  },
  sensitivity: {
    title: 'Basiszins & Market Sensitivity Matrix',
    subtitle: 'Evaluate higher Basiszins rates vs. flat (0%) or falling (-10%) market years',
    scenarioCol: 'Scenario',
    basiszinsCol: 'Basiszins',
    vorabBruttoCol: 'Vorab (Gross)',
    afterTfCol: 'After Teilfr.',
    taxableCol: 'Taxable Base',
    cashCol: 'Cash Needed',
    rows: {
      current: 'Current Configuration',
      shock: 'Basiszins Rate Shock',
      flat: 'Flat Market (0% Gain)',
      drop_10: 'Market Drop (-10%)',
    },
  },
  table: {
    title: 'Position-by-Position ETF Breakdown',
    subtitle: 'Edit values inline; all figures align in tabular-nums and auto-save locally',
    emptyTitle: 'No ETF positions configured',
    emptyBody: 'Add an accumulating or distributing ETF position to simulate Basisertrag, Teilfreistellung, and Verrechnungskonto liquidity.',
    cols: {
      position: 'ETF / Fund Position',
      category: 'Category',
      teilfreistellung: 'Teilfr. %',
      startValue: 'Start Value (€)',
      endValue: 'Year-End (€)',
      distributions: 'Distrib. (€)',
      purchaseMonth: 'Buy Month',
      basisertrag: 'Basisertrag',
      actualGain: 'Actual Gain',
      vorabBrutto: 'Vorab Gross',
      afterTf: 'After Teilfr.',
      offsets: 'Verlust / FSA',
      cashNeeded: 'Tax / Cash',
      actions: 'Actions',
    },
    categories: {
      equity_30: 'Equity ETF (30%)',
      mixed_15: 'Mixed Fund (15%)',
      other_0: 'Bond / Money Mkt (0%)',
      custom: 'Custom %',
    },
    months: [
      '01 Jan (12/12)',
      '02 Feb (11/12)',
      '03 Mar (10/12)',
      '04 Apr (9/12)',
      '05 May (8/12)',
      '06 Jun (7/12)',
      '07 Jul (6/12)',
      '08 Aug (5/12)',
      '09 Sep (4/12)',
      '10 Oct (3/12)',
      '11 Nov (2/12)',
      '12 Dec (1/12)',
    ],
    totalRow: 'Portfolio Total',
  },
  scenariosSection: {
    title: 'Programmatic Scenarios & URL Presets',
    subtitle: 'Jump directly to common German ETF tax configurations via shareable hash routes',
    loadBtn: 'Load Scenario',
    activeLabel: 'Active',
  },
  editorial: {
    sections: [
      {
        h2: 'How Basiszins, Basisertrag (0.7) and Vorabpauschale Are Calculated Position by Position',
        intro:
          'Under Germany’s Investmentsteuergesetz (InvStG § 18), accumulating ETFs (thesaurierende ETFs) and low-distribution funds are taxed annually on a deemed minimum return called the Vorabpauschale. Brokers typically debit this tax from your Verrechnungskonto in January or February of the following year.',
        blocks: [
          {
            h3: 'Why min(Basisertrag, Actual Gain) Protects Investors in Down Years',
            body: 'First, the Basisertrag equals Start Value × Basiszins × 0.7. That statutory cap is compared against your actual annual fund performance (Year-End Value − Start Value + Distributions). Because the lower value applies, flat or negative market years automatically result in a Vorabpauschale of €0.',
          },
          {
            h3: 'Deducting Distributions and Prorating Mid-Year Purchases (Unterjährige Käufe)',
            body: 'Cash distributions received during the calendar year are subtracted from the capped base. For units purchased after January, the Basisertrag is reduced by 1/12 for each full month preceding the purchase month (for example, a July purchase retains 6/12 of the annual figure).',
          },
        ],
      },
      {
        h2: 'Teilfreistellung, Freistellungsauftrag & Verrechnungskonto Cash Buffer Planning',
        intro:
          'Before German withholding tax applies, statutory partial exemptions and personal tax allowances reduce your taxable base substantially.',
        blocks: [
          {
            h3: 'Teilfreistellung (30% Equity, 15% Mixed, 0% Bonds) and Freistellungsauftrag',
            body: 'Equity ETFs holding at least 51% stocks receive a 30% Teilfreistellung, mixed funds receive 15%, and bond or money market ETFs receive 0%. Afterwards, any general Verlustverrechnungstopf and your remaining Freistellungsauftrag (€1,000 single or €2,000 Zusammenveranlagung) offset the taxable amount.',
          },
          {
            h3: 'Avoiding Overdraft Interest or Forced Share Sales in January',
            body: 'Whatever remains taxable is subject to 25% Abgeltungsteuer plus 5.5% Solidaritätszuschlag (26.375% combined) and optional 8% or 9% Kirchensteuer. Funding your Verrechnungskonto with this exact cash buffer ahead of January prevents overdraft fees or partial broker share liquidations.',
          },
        ],
      },
      {
        h2: 'Step-by-Step Scenarios, CSV/JSON Export & A4 Broker Statement Filing',
        intro:
          'Every position, sensitivity check, and custom parameter stays strictly inside your browser via localStorage.',
        blocks: [
          {
            h3: 'Audit Positions, Share Links, and Print Clean A4 Summaries',
            body: 'Export your complete per-position breakdown to CSV or JSON, generate a compact #vp= shareable URL or WhatsApp summary, or print the clean A4 summary sheet without navigation bars to archive alongside your annual broker tax certificate.',
          },
        ],
      },
    ],
    faqTitle: 'Frequently Asked Questions about German ETF Vorabpauschale',
    faqs: [
      {
        q: 'Do I pay double tax when I eventually sell my accumulating ETF?',
        a: 'No. Every euro of Vorabpauschale taxed during your holding period is recorded by your German broker and deducted from your taxable capital gain when you sell the shares later.',
      },
      {
        q: 'What happens if my ETF lost value or stayed flat during the year?',
        a: 'Because Vorabpauschale takes the minimum of Basisertrag and actual annual gain (Wertsteigerung + Ausschüttungen), a zero or negative return produces €0 Vorabpauschale and €0 cash debit.',
      },
      {
        q: 'How do Kirchensteuer (8% or 9%) and Solidaritätszuschlag affect the rate?',
        a: 'Under § 32d EStG, church tax reduces the 25% Abgeltungsteuer slightly: 8% KiSt yields ~27.82% total tax and 9% KiSt yields ~28.00% total tax (compared to 26.375% without church tax).',
      },
      {
        q: 'How are mid-year purchases (unterjährige Käufe) handled?',
        a: 'For each full calendar month before the purchase month, the annual Basisertrag is reduced by 1/12. Buying in July means 6 full months preceded July, leaving 6/12 (50%) of the annual rate.',
      },
      {
        q: 'Is any personal or brokerage data uploaded to a server?',
        a: 'No. DeVorabCue executes 100% client-side in your browser. Scenarios are stored only in your localStorage or optional URL hashes, with zero backend or AI API calls.',
      },
    ],
    disclaimerTitle: 'Transparent Educational Notice',
    disclaimerBody:
      '100% client-side Vorabpauschale & Verrechnungskonto liquidity calculator for accumulating ETFs/funds in Germany modeling per-position start value, year-end value, distributions, purchase month proration, Basiszins & 0.7 factor, Teilfreistellung (30% equity, 15% mixed, custom), Freistellungsauftrag / Sparer-Pauschbetrag (single or Zusammenveranlagung), Abgeltungsteuer + Soli + optional Kirchensteuer, Verlustverrechnungstopf impact, Basiszins/market sensitivity, position table, SVG chart, CSV/JSON export, shareable links, and clean A4 printable broker summary. Educational tax-planning utility only — German InvStG rules, official Bundesbank Basiszins rates, Teilfreistellung categories, Freistellungsauftrag limits, church tax rates, and broker withholding mechanics depend on legislation and account setup; verify exact figures with a German Steuerberater or your broker statement. Never enter Steuer-ID, Steuernummer, real names, exact addresses, IBAN/Verrechnungskonto numbers, brokerage account numbers, or login credentials. All scenarios, notes, and shared links run locally in your browser without a backend or AI API calls.',
  },
  print: {
    title: 'DeVorabCue — A4 Vorabpauschale & Verrechnungskonto Archival Summary',
    generatedOn: 'Simulated on',
    brokerNote: 'Local planning sheet for archival alongside your annual German broker tax statement.',
    parametersHeading: 'Configured Tax Parameters',
  },
  footer: {
    copyright: 'DeVorabCue · Client-Side German ETF Tax & Liquidity Planner',
    localOnly: 'Zero-Upload Browser Execution',
  },
};

const DE_BUNDLE: TranslationBundle = {
  seo: {
    title: 'DeVorabCue — Vorabpauschale ETF Rechner & Verrechnungskonto Planer',
    description:
      'Vorabpauschale berechnen für thesaurierende ETFs: Basiszins, Basisertrag (0,7), Teilfreistellung 30 %, Freistellungsauftrag & Verrechnungskonto Cash Buffer. 100 % lokal.',
    keywords:
      'vorabpauschale berechnen etf rechner basiszins teilfreistellung 30 prozent freistellungsauftrag verrechnungskonto unterjaehrige kaeufe',
  },
  nav: {
    calculator: 'Rechner',
    positions: 'Positionen',
    scenarios: 'Szenarien',
    guide: 'Leitfaden & FAQ',
  },
  hero: {
    title: 'Vorabpauschale & Verrechnungskonto Liquiditätsrechner für ETFs in Deutschland',
    subtitle:
      'Positionsgenaue Berechnung nach InvStG: Basiszins, Basisertrag (Faktor 0,7), Teilfreistellung, Freistellungsauftrag, Kirchensteuer, Verlustverrechnungstopf und exakter Cash-Bedarf auf dem Verrechnungskonto.',
    privacyLine: '100 % im Browser · Kein Server-Upload · Keine Abfrage von Steuer-ID, IBAN oder Zugangsdaten',
  },
  actions: {
    exportCsv: 'CSV exportieren',
    exportJson: 'JSON exportieren',
    importJson: 'JSON importieren',
    copyLink: 'Link kopieren',
    copied: 'Link kopiert',
    shareWhatsapp: 'WhatsApp',
    printA4: 'A4-Übersicht drucken',
    reset: 'Zurücksetzen',
    addPosition: 'ETF-Position hinzufügen',
    loadSample: 'Beispieldepot laden',
    remove: 'Entfernen',
    duplicate: 'Duplizieren',
  },
  presets: {
    aktien_30: {
      label: 'Aktien-ETF 30 % Teilfreistellung',
      summary: '85.000 € Start -> 94.000 € Ende · Basiszins 2,53 % · 1.000 € FSA',
      stepByStep:
        'Berechnet zwei thesaurierende Aktien-ETFs über volle 12 Monate mit 30 % Teilfreistellung und 150 € anderweitig genutztem Sparer-Pauschbetrag.',
    },
    unterjaehrig: {
      label: 'Unterjährige Käufe (Prorata)',
      summary: 'Kauf im Juli (6/12 Monate) + Altbestand · 9 % Kirchensteuer',
      stepByStep:
        'Demonstriert die Zwölftelung nach § 18 Abs. 2 InvStG bei einem Einmalkauf im Juli (6/12) neben einem Volljahresbestand inklusive 9 % Kirchensteuer.',
    },
    zusammen_2000: {
      label: 'Zusammenveranlagung (2.000 € FSA)',
      summary: '2.000 € Sparer-Pauschbetrag · Aktien-, Misch- & Geldmarkt-ETF',
      stepByStep:
        'Verteilt einen gemeinsamen Freistellungsauftrag von 2.000 € auf Aktien-ETF (30 %), Mischfonds (15 % mit Ausschüttung) und Geldmarkt-ETF (0 %).',
    },
    basiszins_sens: {
      label: 'Basiszins-Sensitivität & Verlusttopf',
      summary: '3,20 % Basiszins + 1,0 %-Schock · 250 € Verlusttopf · 8 % KiSt',
      stepByStep:
        'Testet höhere Basiszins-Sätze, 8 % Kirchensteuer, Anrechnung von Ausschüttungen (880 €) und Verrechnung über 250 € allgemeinem Verlusttopf.',
    },
  },
  settings: {
    heading: 'Steuer- & Liquiditätsparameter',
    basiszinsLabel: 'Basiszins (%)',
    basiszinsHint: 'Offizieller Bundesbank-Basiszins (z. B. 2,29 % für 2024, 2,53 % für 2025, 3,20 % für 2026)',
    legalFactorLabel: 'Gesetzlicher Faktor',
    fsaLabel: 'Freistellungsauftrag / Sparer-Pauschbetrag (€)',
    fsaSingle: 'Einzel 1.000 €',
    fsaJoint: 'Zusammen 2.000 €',
    otherUsedLabel: 'Bereits anderweitig genutzt (€)',
    abgRateLabel: 'Abgeltungsteuer (%)',
    soliRateLabel: 'Solidaritätszuschlag (%)',
    kistLabel: 'Kirchensteuer',
    kistNone: '0 % (Keine)',
    kist8: '8 % (BW / BY)',
    kist9: '9 % (Übrige Länder)',
    verlustLabel: 'Verlustverrechnungstopf Sonstige (€)',
    shockLabel: 'Basiszins-Sensitivität (+/- %-Pkt.)',
    notesLabel: 'Lokale Notiz für Depot-Ablage',
    notesPlaceholder: 'Optionale Notiz für den A4-Ausdruck (keine Steuer-ID, IBAN oder Kontonummern eingeben).',
    privacyWarning: 'Geben Sie niemals Steuer-ID, Steuernummer, IBAN oder echte Depotnummern ein.',
  },
  kpis: {
    vorabBrutto: 'Vorabpauschale (Brutto)',
    afterTeilfreistellung: 'Nach Teilfreistellung',
    fsaUsedFree: 'Freistellungsauftrag Genutzt / Frei',
    taxWithheld: 'Steuerabzug (inkl. Soli & KiSt)',
    verrechnungskonto: 'Verrechnungskonto Cash-Bedarf',
    coveredByFsa: 'Durch FSA / Verluste gedeckt',
    cashNeededBadge: 'Deckung prüfen',
    zeroTaxBadge: 'Kein Abzug',
    effectiveRate: 'Effektiver Steuersatz',
    verlustUsed: 'Verlusttopf genutzt',
  },
  chart: {
    title: 'Depot-Wasserfall & Verrechnungskonto-Liquidität',
    subtitle: 'Deterministische Herleitung vom Basisertrag bis zur Januar-Abbuchung',
    basisertrag: 'Basisertrag (anteilig)',
    actualGain: 'Reale Wertentwicklung',
    vorabBrutto: 'Vorabpauschale Brutto',
    afterTf: 'Nach Teilfreistellung',
    taxableBase: 'Steuerpflichtige Basis',
    cashRequired: 'Cash-Bedarf Konto',
    fsaBarTitle: 'Auslastung Freistellungsauftrag',
    fsaUsedHere: 'Durch Vorabpauschale',
    fsaUsedOther: 'Anderweitig genutzt',
    fsaRemaining: 'Noch verfügbar',
    schemaTitle: 'Statisches Ablaufschema nach § 18 InvStG',
    schemaSubtitle: 'So ermittelt Ihre deutsche Depotbank den Steuerabzug im Januar/Februar',
  },
  sensitivity: {
    title: 'Basiszins- & Marktsensitivität',
    subtitle: 'Auswirkung von Basiszins-Anstieg sowie Stagnation (0 %) oder Rückgang (-10 %)',
    scenarioCol: 'Szenario',
    basiszinsCol: 'Basiszins',
    vorabBruttoCol: 'Vorab Brutto',
    afterTfCol: 'Nach Teilfr.',
    taxableCol: 'Steuerbasis',
    cashCol: 'Cash-Bedarf',
    rows: {
      current: 'Aktuelle Parameter',
      shock: 'Basiszins-Schock',
      flat: 'Seitwärtsmarkt (0 %)',
      drop_10: 'Marktrückgang (-10 %)',
    },
  },
  table: {
    title: 'Positionsgenaue ETF-Auswertung',
    subtitle: 'Werte direkt bearbeiten; alle Zahlen in tabular-nums und lokal gespeichert',
    emptyTitle: 'Keine ETF-Positionen vorhanden',
    emptyBody: 'Fügen Sie einen thesaurierenden oder ausschüttenden ETF hinzu, um Basisertrag, Teilfreistellung und Verrechnungskonto-Liquidität zu simulieren.',
    cols: {
      position: 'ETF / Fonds-Position',
      category: 'Kategorie',
      teilfreistellung: 'Teilfr. %',
      startValue: 'Jahresanfang (€)',
      endValue: 'Jahresendwert (€)',
      distributions: 'Ausschütt. (€)',
      purchaseMonth: 'Kaufmonat',
      basisertrag: 'Basisertrag',
      actualGain: 'Wertzuwachs',
      vorabBrutto: 'Vorab Brutto',
      afterTf: 'Nach Teilfr.',
      offsets: 'Verlust / FSA',
      cashNeeded: 'Steuer / Cash',
      actions: 'Aktion',
    },
    categories: {
      equity_30: 'Aktien-ETF (30 %)',
      mixed_15: 'Mischfonds (15 %)',
      other_0: 'Renten / Geldmarkt (0 %)',
      custom: 'Benutzerdefiniert',
    },
    months: [
      '01 Jan (12/12)',
      '02 Feb (11/12)',
      '03 Mär (10/12)',
      '04 Apr (9/12)',
      '05 Mai (8/12)',
      '06 Jun (7/12)',
      '07 Jul (6/12)',
      '08 Aug (5/12)',
      '09 Sep (4/12)',
      '10 Okt (3/12)',
      '11 Nov (2/12)',
      '12 Dez (1/12)',
    ],
    totalRow: 'Gesamtes Depot',
  },
  scenariosSection: {
    title: 'Programmatische Szenarien & Direkt-Presets',
    subtitle: 'Typische Konstellationen rund um Aktien-ETFs, unterjährige Käufe und Zusammenveranlagung mit einem Klick laden',
    loadBtn: 'Szenario laden',
    activeLabel: 'Aktiv',
  },
  editorial: {
    sections: [
      {
        h2: 'Wie Basiszins, Basisertrag (0,7) und Vorabpauschale pro Position berechnet werden',
        intro:
          'Nach § 18 Investmentsteuergesetz (InvStG) unterliegen thesaurierende ETFs sowie teil-ausschüttende Fonds einer jährlichen Vorabpauschale. Deutsche Depotbanken buchen die resultierende Steuer meist zwischen Anfang Januar und Februar vom Verrechnungskonto ab.',
        blocks: [
          {
            h3: 'Warum min(Basisertrag, realer Wertzuwachs) bei Verlusten auf 0 € begrenzt',
            body: 'Zunächst wird der Basisertrag aus Startwert × Basiszins × 0,7 bestimmt. Dieser gesetzliche Richtwert wird mit der tatsächlichen Jahresperformance (Jahresendwert − Jahresanfangswert + Ausschüttungen) verglichen. Da stets der niedrigere Wert gilt, fällt bei stagnation oder Kursverlusten automatisch 0 € Vorabpauschale an.',
          },
          {
            h3: 'Abzug von Ausschüttungen und Zwölftelung bei unterjährigen Käufen',
            body: 'Im Kalenderjahr zugeflossene Ausschüttungen werden direkt abgezogen. Wurde eine ETF-Tranche erst im Laufe des Jahres erworben, verringert sich der Basisertrag für jeden vollen Vormonat um 1/12 (ein Kauf im Juli entspricht z. B. 6/12 Haltedauer).',
          },
        ],
      },
      {
        h2: 'Teilfreistellung (30 % / 15 %), Freistellungsauftrag, Verlusttopf & Verrechnungskonto',
        intro:
          'Bevor Abgeltungsteuer berechnet wird, greifen gesetzliche Teilfreistellungen, Verlustverrechnungstöpfe und Ihr Sparer-Pauschbetrag.',
        blocks: [
          {
            h3: 'Steuerminderung durch Teilfreistellung und Freistellungsauftrag',
            body: 'Aktien-ETFs (mind. 51 % Aktienquote) erhalten 30 % Teilfreistellung, Mischfonds 15 %, Renten- und Geldmarkt-ETFs 0 %. Danach mindern der allgemeine Verlustverrechnungstopf (Sonstige) und Ihr verbleibender Freistellungsauftrag (1.000 € einzeln / 2.000 € Zusammenveranlagung) die Steuerbasis.',
          },
          {
            h3: 'Liquidität auf dem Verrechnungskonto rechtzeitig vor Januar bereithalten',
            body: 'Auf die verbleibende Bemessungsgrundlage erhebt der Broker 25 % Abgeltungsteuer zzgl. 5,5 % Solidaritätszuschlag (26,375 %) sowie optional 8 % oder 9 % Kirchensteuer. Wer genau diesen Euro-Betrag auf dem Verrechnungskonto vorhält, vermeidet Überziehungszinsen oder Teilverkäufe.',
          },
        ],
      },
      {
        h2: 'Szenarien, CSV/JSON-Export, teilbare Links und A4-Druckansicht für die Steuerablage',
        intro:
          'Alle Eingaben, Sensitivitätsanalysen und Notizen bleiben ausschließlich lokal in Ihrem Browser (localStorage).',
        blocks: [
          {
            h3: 'Positionstabelle prüfen, exportieren und sauber auf A4 ausdrucken',
            body: 'Exportieren Sie die Tabelle als CSV oder JSON, teilen Sie ein anonymes Szenario per #vp=-Link oder WhatsApp und drucken Sie das kompakte A4-Protokoll ohne Menüs für den Abgleich mit der Jahressteuerbescheinigung.',
          },
        ],
      },
    ],
    faqTitle: 'Häufige Fragen zur ETF-Vorabpauschale (FAQ)',
    faqs: [
      {
        q: 'Führt die Vorabpauschale beim späteren ETF-Verkauf zu einer Doppelbesteuerung?',
        a: 'Nein. Bereits versteuerte Vorabpauschalen werden von Ihrer Depotbank gespeichert und beim späteren Verkauf der ETF-Anteile vollständig vom Veräußerungsgewinn abgezogen.',
      },
      {
        q: 'Was passiert, wenn mein ETF im Kalenderjahr im Minus oder bei 0 % liegt?',
        a: 'Da stets das Minimum aus Basisertrag und realer Wertentwicklung (Wertsteigerung + Ausschüttungen) angesetzt wird, beträgt die Vorabpauschale in Verlust- oder Nulljahren exakt 0 €.',
      },
      {
        q: 'Wie wirken sich Kirchensteuer (8 % / 9 %) und Solidaritätszuschlag aus?',
        a: 'Durch die gesetzliche Ermäßigung nach § 32d EStG sinkt die Abgeltungsteuer leicht: Mit 8 % Kirchensteuer liegt der Gesamtabzug bei ca. 27,82 %, mit 9 % bei ca. 28,00 % (ohne Kirchensteuer bei 26,375 %).',
      },
      {
        q: 'Wie berechnet sich die Vorabpauschale bei unterjährigen Käufen?',
        a: 'Für jeden vollen Monat vor dem Kaufmonat wird 1/12 abgezogen. Bei einem Kauf im Juli gingen sechs volle Monate (Januar bis Juni) voraus – angesetzt werden 6/12.',
      },
      {
        q: 'Werden Depotdaten oder Notizen an einen Server übertragen?',
        a: 'Nein. DeVorabCue rechnet zu 100 % lokal im Browser ohne Backend oder KI-Schnittstellen. Alle Einstellungen verbleiben in Ihrem localStorage.',
      },
    ],
    disclaimerTitle: 'Transparenter Bildungshinweis',
    disclaimerBody:
      '100% client-side Vorabpauschale & Verrechnungskonto liquidity calculator for accumulating ETFs/funds in Germany modeling per-position start value, year-end value, distributions, purchase month proration, Basiszins & 0.7 factor, Teilfreistellung (30% equity, 15% mixed, custom), Freistellungsauftrag / Sparer-Pauschbetrag (single or Zusammenveranlagung), Abgeltungsteuer + Soli + optional Kirchensteuer, Verlustverrechnungstopf impact, Basiszins/market sensitivity, position table, SVG chart, CSV/JSON export, shareable links, and clean A4 printable broker summary. Educational tax-planning utility only — German InvStG rules, official Bundesbank Basiszins rates, Teilfreistellung categories, Freistellungsauftrag limits, church tax rates, and broker withholding mechanics depend on legislation and account setup; verify exact figures with a German Steuerberater or your broker statement. Never enter Steuer-ID, Steuernummer, real names, exact addresses, IBAN/Verrechnungskonto numbers, brokerage account numbers, or login credentials. All scenarios, notes, and shared links run locally in your browser without a backend or AI API calls.',
  },
  print: {
    title: 'DeVorabCue — A4-Archivübersicht Vorabpauschale & Verrechnungskonto',
    generatedOn: 'Simuliert am',
    brokerNote: 'Lokale Planungsunterlage zur Ablage neben dem Steuerbeleg Ihrer Depotbank.',
    parametersHeading: 'Konfigurierte Steuerparameter',
  },
  footer: {
    copyright: 'DeVorabCue · Lokaler ETF-Vorabpauschale- & Liquiditätsplaner',
    localOnly: '100 % Client-Side ohne Server-Upload',
  },
};

function makeLocalizedBundle(
  base: TranslationBundle,
  overrides: Partial<TranslationBundle> & {
    seo: TranslationBundle['seo'];
    nav: TranslationBundle['nav'];
    hero: TranslationBundle['hero'];
  }
): TranslationBundle {
  return {
    ...base,
    ...overrides,
    actions: { ...base.actions, ...(overrides.actions ?? {}) },
    settings: { ...base.settings, ...(overrides.settings ?? {}) },
    kpis: { ...base.kpis, ...(overrides.kpis ?? {}) },
    chart: { ...base.chart, ...(overrides.chart ?? {}) },
    sensitivity: { ...base.sensitivity, ...(overrides.sensitivity ?? {}) },
    table: { ...base.table, ...(overrides.table ?? {}) },
    scenariosSection: { ...base.scenariosSection, ...(overrides.scenariosSection ?? {}) },
    print: { ...base.print, ...(overrides.print ?? {}) },
    footer: { ...base.footer, ...(overrides.footer ?? {}) },
  };
}

export const TRANSLATIONS: Record<LangCode, TranslationBundle> = {
  de: DE_BUNDLE,
  en: EN_BUNDLE,
  es: makeLocalizedBundle(EN_BUNDLE, {
    seo: {
      title: 'DeVorabCue — Calculadora Vorabpauschale ETF Alemania',
      description:
        'Calcula la Vorabpauschale de ETFs acumulativos en Alemania: Basiszins, Basisertrag (0,7), Teilfreistellung 30 %, Freistellungsauftrag y efectivo en Verrechnungskonto.',
      keywords: 'vorabpauschale calculadora etf alemania basiszins teilfreistellung freistellungsauftrag verrechnungskonto',
    },
    nav: { calculator: 'Simulador', positions: 'Posiciones', scenarios: 'Escenarios', guide: 'Guía Fiscal' },
    hero: {
      title: 'Simulador de Vorabpauschale y Liquidez en Verrechnungskonto para ETFs en Alemania',
      subtitle:
        'Cálculo por posición según InvStG: Basiszins, Basisertrag (0,7), Teilfreistellung, Freistellungsauftrag, Kirchensteuer, Verlustverrechnungstopf y efectivo exacto necesario en enero.',
      privacyLine: '100 % en el navegador · Sin subida a servidores · No solicita Steuer-ID, IBAN ni credenciales',
    },
    actions: {
      ...EN_BUNDLE.actions,
      exportCsv: 'Exportar CSV',
      exportJson: 'Exportar JSON',
      importJson: 'Importar JSON',
      copyLink: 'Copiar enlace',
      copied: 'Enlace copiado',
      printA4: 'Imprimir A4',
      reset: 'Restablecer',
      addPosition: 'Añadir posición ETF',
      loadSample: 'Cargar cartera ejemplo',
      remove: 'Eliminar',
      duplicate: 'Duplicar',
    },
    settings: {
      ...EN_BUNDLE.settings,
      heading: 'Parámetros fiscales y de liquidez',
      fsaSingle: 'Individual 1.000 €',
      fsaJoint: 'Conjunta 2.000 €',
      otherUsedLabel: 'Ya consumido en otras cuentas (€)',
      kistLabel: 'Kirchensteuer (Impuesto eclesiástico)',
      verlustLabel: 'Verlustverrechnungstopf disponible (€)',
      notesLabel: 'Notas locales para archivo A4',
    },
    kpis: {
      ...EN_BUNDLE.kpis,
      vorabBrutto: 'Vorabpauschale (Bruta)',
      afterTeilfreistellung: 'Tras Teilfreistellung',
      fsaUsedFree: 'Freistellungsauftrag Usado / Libre',
      taxWithheld: 'Impuesto estimado (Soli + KiSt)',
      verrechnungskonto: 'Efectivo requerido Verrechnungskonto',
    },
  }),
  fr: makeLocalizedBundle(EN_BUNDLE, {
    seo: {
      title: 'DeVorabCue — Calculateur Vorabpauschale ETF Allemagne',
      description:
        'Calculez la Vorabpauschale pour ETF capitalisants en Allemagne : Basiszins, Basisertrag (0,7), Teilfreistellung 30 %, Freistellungsauftrag et liquidités Verrechnungskonto.',
      keywords: 'vorabpauschale calculateur etf allemagne basiszins teilfreistellung freistellungsauftrag verrechnungskonto',
    },
    nav: { calculator: 'Calculateur', positions: 'Positions', scenarios: 'Scénarios', guide: 'Guide Fiscal' },
    hero: {
      title: 'Simulateur Vorabpauschale & Liquidités Verrechnungskonto pour ETF en Allemagne',
      subtitle:
        'Calcul ligne par ligne selon InvStG : Basiszins, Basisertrag (0,7), Teilfreistellung, Freistellungsauftrag, Kirchensteuer et trésorerie requise en janvier.',
      privacyLine: '100 % local dans le navigateur · Aucun envoi serveur · Aucun Steuer-ID ni IBAN requis',
    },
    actions: {
      ...EN_BUNDLE.actions,
      exportCsv: 'Exporter CSV',
      exportJson: 'Exporter JSON',
      importJson: 'Importer JSON',
      copyLink: 'Copier le lien',
      copied: 'Lien copié',
      printA4: 'Imprimer A4',
      reset: 'Réinitialiser',
      addPosition: 'Ajouter un ETF',
    },
  }),
  pt: makeLocalizedBundle(EN_BUNDLE, {
    seo: {
      title: 'DeVorabCue — Calculadora Vorabpauschale ETF Alemanha',
      description:
        'Simule a Vorabpauschale para ETFs acumulativos na Alemanha: Basiszins, Basisertrag (0,7), Teilfreistellung 30 %, Freistellungsauftrag e saldo em Verrechnungskonto.',
      keywords: 'vorabpauschale calculadora etf alemanha basiszins teilfreistellung freistellungsauftrag verrechnungskonto',
    },
    nav: { calculator: 'Simulador', positions: 'Posições', scenarios: 'Cenários', guide: 'Guia Fiscal' },
    hero: {
      title: 'Simulador Vorabpauschale e Liquidez Verrechnungskonto para ETFs na Alemanha',
      subtitle:
        'Cálculo posição a posição segundo a InvStG: Basiszins, Basisertrag (0,7), Teilfreistellung, Freistellungsauftrag, Kirchensteuer e reserva em caixa.',
      privacyLine: '100 % no navegador · Sem envio a servidores · Nunca solicita Steuer-ID ou IBAN',
    },
    actions: {
      ...EN_BUNDLE.actions,
      exportCsv: 'Exportar CSV',
      exportJson: 'Exportar JSON',
      importJson: 'Importar JSON',
      copyLink: 'Copiar link',
      copied: 'Link copiado',
      printA4: 'Imprimir A4',
      reset: 'Redefinir',
      addPosition: 'Adicionar ETF',
    },
  }),
  ar: makeLocalizedBundle(EN_BUNDLE, {
    seo: {
      title: 'DeVorabCue — حاسبة Vorabpauschale لصناديق ETF في ألمانيا',
      description:
        'احسب ضريبة Vorabpauschale لصناديق ETF التراكمية في ألمانيا: Basiszins وBasisertrag وTeilfreistellung 30% وحد الإعفاء Freistellungsauftrag والسيولة المطلوبة في Verrechnungskonto.',
      keywords: 'vorabpauschale etf calculator germany basiszins teilfreistellung freistellungsauftrag verrechnungskonto',
    },
    nav: { calculator: 'الحاسبة', positions: 'المراكز', scenarios: 'السيناريوهات', guide: 'الدليل الضريبي' },
    hero: {
      title: 'محاكي ضريبة Vorabpauschale وسيولة حساب Verrechnungskonto لصناديق ETF في ألمانيا',
      subtitle:
        'حساب تفصيلي لكل صندوق وفق قانون InvStG يشمل Basiszins ومعامل 0.7 وTeilfreistellung وFreistellungsauftrag وضريبة الكنيسة والسيولة النقدية المطلوبة.',
      privacyLine: 'يعمل 100% داخل المتصفح · بدون خوادم · لا يطلب Steuer-ID أو IBAN أو بيانات دخول',
    },
    actions: {
      ...EN_BUNDLE.actions,
      exportCsv: 'تصدير CSV',
      exportJson: 'تصدير JSON',
      importJson: 'استيراد JSON',
      copyLink: 'نسخ الرابط',
      copied: 'تم النسخ',
      printA4: 'طباعة A4',
      reset: 'إعادة ضبط',
      addPosition: 'إضافة صندوق ETF',
    },
  }),
  hi: makeLocalizedBundle(EN_BUNDLE, {
    seo: {
      title: 'DeVorabCue — जर्मनी ETF Vorabpauschale और कैश बफर कैलकुलेटर',
      description:
        'जर्मनी में Accumulating ETFs के लिए Vorabpauschale की गणना करें: Basiszins, Basisertrag (0.7), 30% Teilfreistellung, Freistellungsauftrag और Verrechnungskonto कैश बफर।',
      keywords: 'vorabpauschale etf calculator germany basiszins teilfreistellung freistellungsauftrag verrechnungskonto',
    },
    nav: { calculator: 'कैलकुलेटर', positions: 'पोजीशन', scenarios: 'परिदृश्य', guide: 'टैक्स गाइड' },
    hero: {
      title: 'जर्मनी में ETF के लिए Vorabpauschale और Verrechnungskonto लिक्विडिटी सिम्युलेटर',
      subtitle:
        'InvStG के अनुसार प्रत्येक ETF की सटीक गणना: Basiszins, Basisertrag (0.7), Teilfreistellung, Freistellungsauftrag, Kirchensteuer और जनवरी नकद आवश्यकता।',
      privacyLine: '100% ब्राउज़र में · कोई सर्वर अपलोड नहीं · Steuer-ID या IBAN की आवश्यकता नहीं',
    },
  }),
  ru: makeLocalizedBundle(EN_BUNDLE, {
    seo: {
      title: 'DeVorabCue — Калькулятор Vorabpauschale ETF в Германии',
      description:
        'Расчет Vorabpauschale для аккумулирующих ETF в Германии: Basiszins, Basisertrag (0.7), Teilfreistellung 30%, Freistellungsauftrag и резерв на Verrechnungskonto.',
      keywords: 'vorabpauschale калькулятор etf германия basiszins teilfreistellung freistellungsauftrag verrechnungskonto',
    },
    nav: { calculator: 'Калькулятор', positions: 'Позиции', scenarios: 'Сценарии', guide: 'Справка' },
    hero: {
      title: 'Калькулятор Vorabpauschale и резерва на Verrechnungskonto для ETF в Германии',
      subtitle:
        'Позиционный расчет по InvStG: Basiszins, Basisertrag (0.7), Teilfreistellung, Freistellungsauftrag, Kirchensteuer и точная сумма кэша к январю.',
      privacyLine: '100% в браузере · Без отправки на сервер · Без запроса Steuer-ID и IBAN',
    },
  }),
  zh: makeLocalizedBundle(EN_BUNDLE, {
    seo: {
      title: 'DeVorabCue — 德国 ETF Vorabpauschale 预缴税与现金缓冲计算器',
      description:
        '计算德国累积型 ETF 的 Vorabpauschale：Basiszins、Basisertrag (0.7)、30% 部分免税 Teilfreistellung、Freistellungsauftrag 免税额及 Verrechnungskonto 现金缓冲。',
      keywords: 'vorabpauschale etf calculator germany basiszins teilfreistellung freistellungsauftrag verrechnungskonto',
    },
    nav: { calculator: '计算器', positions: '持仓明细', scenarios: '预设情景', guide: '税务指南' },
    hero: {
      title: '德国 ETF Vorabpauschale 预缴税与 Verrechnungskonto 流动性模拟器',
      subtitle:
        '按 InvStG 逐仓位精确计算：Basiszins、Basisertrag (0.7)、Teilfreistellung、Freistellungsauftrag、教会税与 1 月扣款所需现金储备。',
      privacyLine: '100% 浏览器本地运行 · 零服务器上传 · 不收集税号 Steuer-ID 或 IBAN',
    },
  }),
  ja: makeLocalizedBundle(EN_BUNDLE, {
    seo: {
      title: 'DeVorabCue — ドイツ ETF Vorabpauschale・現金バッファ計算機',
      description:
        'ドイツの累積型 ETF の Vorabpauschale を計算：Basiszins、Basisertrag (0.7)、Teilfreistellung 30%、Freistellungsauftrag、Verrechnungskonto 必要現金。',
      keywords: 'vorabpauschale etf calculator germany basiszins teilfreistellung freistellungsauftrag verrechnungskonto',
    },
    nav: { calculator: '計算ツール', positions: '保有銘柄', scenarios: 'シナリオ', guide: '税制ガイド' },
    hero: {
      title: 'ドイツ ETF Vorabpauschale ＆ Verrechnungskonto 資金繰りシミュレーター',
      subtitle:
        'InvStG に基づく銘柄別計算：Basiszins、Basisertrag (0.7)、Teilfreistellung、Freistellungsauftrag、教会税、1月引落しに必要な口座残高を試算。',
      privacyLine: '100% ブラウザ完結 · サーバー送信なし · Steuer-ID や IBAN の入力不要',
    },
  }),
};
