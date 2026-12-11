import React from 'react';
import { CANONICAL_BASE_URL, LangCode } from '../config/seo';
import { TranslationBundle } from '../i18n/translations';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { SimulationOutput, TaxSettings } from '../utils/vorabEngine';

interface PrintSummaryProps {
  sim: SimulationOutput;
  settings: TaxSettings;
  notes: string;
  t: TranslationBundle;
  lang: LangCode;
}

export const PrintSummary: React.FC<PrintSummaryProps> = ({
  sim,
  settings,
  notes,
  t,
  lang,
}) => {
  const { summary, positions } = sim;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="print-only text-[#0F172A] space-y-5">
      <div className="border-b-2 border-[#0F172A] pb-3 flex items-baseline justify-between">
        <div>
          <h1 className="text-lg font-bold">{t.print.title}</h1>
          <p className="text-[10px] text-[#475569] mt-0.5">{t.print.brokerNote}</p>
        </div>
        <div className="text-right text-[10px] font-mono tabular-nums text-[#475569]">
          <div>
            {t.print.generatedOn}: {today}
          </div>
          <div>{CANONICAL_BASE_URL}</div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="border border-[#CBD5E1] rounded p-2.5">
          <div className="text-[10px] text-[#475569]">{t.kpis.vorabBrutto}</div>
          <div className="text-sm font-bold font-mono tabular-nums mt-0.5">
            {formatCurrency(summary.totalVorabpauschaleBrutto, lang)}
          </div>
        </div>
        <div className="border border-[#CBD5E1] rounded p-2.5">
          <div className="text-[10px] text-[#475569]">{t.kpis.afterTeilfreistellung}</div>
          <div className="text-sm font-bold font-mono tabular-nums mt-0.5">
            {formatCurrency(summary.totalAfterTeilfreistellung, lang)}
          </div>
        </div>
        <div className="border border-[#CBD5E1] rounded p-2.5">
          <div className="text-[10px] text-[#475569]">{t.kpis.fsaUsedFree}</div>
          <div className="text-sm font-bold font-mono tabular-nums mt-0.5">
            {formatCurrency(summary.totalFreistellungsauftragApplied, lang)} /{' '}
            {formatCurrency(summary.freistellungsauftragRemainingFree, lang)}
          </div>
        </div>
        <div className="border border-[#0F172A] rounded p-2.5 bg-[#F8FAFC]">
          <div className="text-[10px] font-semibold text-[#0F172A]">{t.kpis.verrechnungskonto}</div>
          <div className="text-sm font-bold font-mono tabular-nums mt-0.5">
            {formatCurrency(summary.totalVerrechnungskontoCashRequired, lang)}
          </div>
        </div>
      </div>

      <div className="border border-[#CBD5E1] rounded p-3">
        <div className="text-xs font-semibold mb-2">{t.print.parametersHeading}</div>
        <div className="grid grid-cols-4 gap-2 text-[10px]">
          <div>
            {t.settings.basiszinsLabel}:{' '}
            <strong className="font-mono tabular-nums">
              {formatPercent(settings.basiszinsPct, lang)}
            </strong>
          </div>
          <div>
            {t.settings.legalFactorLabel}:{' '}
            <strong className="font-mono tabular-nums">{settings.legalFactor}</strong>
          </div>
          <div>
            {t.settings.fsaLabel}:{' '}
            <strong className="font-mono tabular-nums">
              {formatCurrency(settings.freistellungsauftragTotal, lang)}
            </strong>
          </div>
          <div>
            {t.settings.kistLabel}:{' '}
            <strong className="font-mono tabular-nums">
              {formatPercent(settings.kirchensteuerRatePct, lang, 0)}
            </strong>
          </div>
          <div>
            {t.settings.otherUsedLabel}:{' '}
            <strong className="font-mono tabular-nums">
              {formatCurrency(settings.otherUsedAllowance, lang)}
            </strong>
          </div>
          <div>
            {t.settings.verlustLabel}:{' '}
            <strong className="font-mono tabular-nums">
              {formatCurrency(settings.verlustverrechnungstopfAvailable, lang)}
            </strong>
          </div>
          <div>
            {t.kpis.effectiveRate}:{' '}
            <strong className="font-mono tabular-nums">
              {formatPercent(summary.effectiveCombinedTaxRatePct, lang, 3)}
            </strong>
          </div>
          <div>
            AbgSt / Soli:{' '}
            <strong className="font-mono tabular-nums">
              {formatCurrency(summary.totalAbgeltungsteuer, lang)} /{' '}
              {formatCurrency(summary.totalSoli, lang)}
            </strong>
          </div>
        </div>
      </div>

      <table className="w-full border-collapse text-[10px]">
        <thead>
          <tr className="border-b border-[#0F172A] text-left">
            <th className="py-1.5 pr-2">{t.table.cols.position}</th>
            <th className="py-1.5 px-1 text-right">{t.table.cols.teilfreistellung}</th>
            <th className="py-1.5 px-1 text-right">{t.table.cols.startValue}</th>
            <th className="py-1.5 px-1 text-right">{t.table.cols.endValue}</th>
            <th className="py-1.5 px-1 text-right">Mon.</th>
            <th className="py-1.5 px-1 text-right">{t.table.cols.basisertrag}</th>
            <th className="py-1.5 px-1 text-right">{t.table.cols.vorabBrutto}</th>
            <th className="py-1.5 px-1 text-right">{t.table.cols.afterTf}</th>
            <th className="py-1.5 px-1 text-right">{t.table.cols.offsets}</th>
            <th className="py-1.5 pl-1 text-right">{t.table.cols.cashNeeded}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0]">
          {positions.map((p) => (
            <tr key={p.id}>
              <td className="py-1.5 pr-2 font-medium">{p.name}</td>
              <td className="py-1.5 px-1 text-right font-mono tabular-nums">
                {p.partialExemptionPct}%
              </td>
              <td className="py-1.5 px-1 text-right font-mono tabular-nums">
                {formatCurrency(p.startValue, lang)}
              </td>
              <td className="py-1.5 px-1 text-right font-mono tabular-nums">
                {formatCurrency(p.endValue, lang)}
              </td>
              <td className="py-1.5 px-1 text-right font-mono tabular-nums">{p.monthsHeld}/12</td>
              <td className="py-1.5 px-1 text-right font-mono tabular-nums">
                {formatCurrency(p.basisertrag, lang)}
              </td>
              <td className="py-1.5 px-1 text-right font-mono tabular-nums">
                {formatCurrency(p.vorabpauschaleBeforePartialExemption, lang)}
              </td>
              <td className="py-1.5 px-1 text-right font-mono tabular-nums">
                {formatCurrency(p.vorabpauschaleAfterTeilfreistellung, lang)}
              </td>
              <td className="py-1.5 px-1 text-right font-mono tabular-nums">
                {formatCurrency(p.freistellungsauftragApplied + p.verlustOffsetApplied, lang)}
              </td>
              <td className="py-1.5 pl-1 text-right font-mono tabular-nums font-bold">
                {formatCurrency(p.verrechnungskontoCashRequired, lang)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {notes.trim().length > 0 && (
        <div className="border border-[#CBD5E1] rounded p-2.5 text-[10px]">
          <div className="font-semibold mb-1">{t.settings.notesLabel}</div>
          <p className="whitespace-pre-wrap text-[#334155]">{notes}</p>
        </div>
      )}

      <div className="border-t border-[#CBD5E1] pt-2 text-[9px] text-[#64748B] leading-relaxed">
        {t.editorial.disclaimerBody}
      </div>
    </div>
  );
};
