import React from 'react';
import { Copy, Plus, Trash2 } from 'lucide-react';
import { LangCode } from '../config/seo';
import { TranslationBundle } from '../i18n/translations';
import { formatCurrency } from '../utils/formatters';
import {
  EtfPosition,
  FundCategory,
  getDefaultPartialExemption,
  PortfolioSummary,
  PositionCalculation,
} from '../utils/vorabEngine';

interface PositionsTableProps {
  positions: EtfPosition[];
  computed: PositionCalculation[];
  summary: PortfolioSummary;
  t: TranslationBundle;
  lang: LangCode;
  onUpdatePosition: (id: string, patch: Partial<EtfPosition>) => void;
  onAddPosition: () => void;
  onDuplicatePosition: (id: string) => void;
  onRemovePosition: (id: string) => void;
  onLoadSample: () => void;
}

export const PositionsTable: React.FC<PositionsTableProps> = ({
  positions,
  computed,
  summary,
  t,
  lang,
  onUpdatePosition,
  onAddPosition,
  onDuplicatePosition,
  onRemovePosition,
  onLoadSample,
}) => {
  const computedById = new Map(computed.map((c) => [c.id, c]));

  return (
    <section id="positions" className="bg-white border border-[#E2E8F0] rounded-xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-lg font-semibold text-[#0F172A]">{t.table.title}</h2>
          <p className="text-xs text-[#64748B] mt-0.5">{t.table.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onAddPosition}
          className="no-print inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.actions.addPosition}</span>
        </button>
      </div>

      {positions.length === 0 ? (
        <div className="border border-dashed border-[#CBD5E1] rounded-lg py-10 px-6 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">{t.table.emptyTitle}</p>
          <p className="text-xs text-[#64748B] mt-1 max-w-md mx-auto">{t.table.emptyBody}</p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onAddPosition}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-lg transition-colors cursor-pointer"
            >
              {t.actions.addPosition}
            </button>
            <button
              type="button"
              onClick={onLoadSample}
              className="px-4 py-2 text-xs font-semibold text-[#334155] bg-[#F8FAFC] border border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer"
            >
              {t.actions.loadSample}
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-left border-collapse min-w-[1140px]">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold text-[#475569]">
                <th className="py-2.5 pr-3">{t.table.cols.position}</th>
                <th className="py-2.5 px-2">{t.table.cols.category}</th>
                <th className="py-2.5 px-2 text-right">{t.table.cols.teilfreistellung}</th>
                <th className="py-2.5 px-2 text-right">{t.table.cols.startValue}</th>
                <th className="py-2.5 px-2 text-right">{t.table.cols.endValue}</th>
                <th className="py-2.5 px-2 text-right">{t.table.cols.distributions}</th>
                <th className="py-2.5 px-2">{t.table.cols.purchaseMonth}</th>
                <th className="py-2.5 px-2 text-right">{t.table.cols.basisertrag}</th>
                <th className="py-2.5 px-2 text-right">{t.table.cols.actualGain}</th>
                <th className="py-2.5 px-2 text-right">{t.table.cols.vorabBrutto}</th>
                <th className="py-2.5 px-2 text-right">{t.table.cols.afterTf}</th>
                <th className="py-2.5 px-2 text-right">{t.table.cols.offsets}</th>
                <th className="py-2.5 px-2 text-right">{t.table.cols.cashNeeded}</th>
                <th className="py-2.5 pl-2 text-right no-print">{t.table.cols.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {positions.map((pos) => {
                const calc = computedById.get(pos.id);
                if (!calc) return null;
                return (
                  <tr key={pos.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-2.5 pr-3 min-w-[180px]">
                      <input
                        type="text"
                        value={pos.name}
                        onChange={(e) => onUpdatePosition(pos.id, { name: e.target.value })}
                        aria-label={t.table.cols.position}
                        className="w-full px-2 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#1E40AF]"
                      />
                    </td>
                    <td className="py-2.5 px-2 min-w-[140px]">
                      <select
                        value={pos.category}
                        onChange={(e) => {
                          const category = e.target.value as FundCategory;
                          onUpdatePosition(pos.id, {
                            category,
                            partialExemptionPct:
                              category === 'custom'
                                ? pos.partialExemptionPct
                                : getDefaultPartialExemption(category),
                          });
                        }}
                        aria-label={t.table.cols.category}
                        className="w-full px-2 py-1.5 text-xs text-[#334155] bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#1E40AF]"
                      >
                        <option value="equity_30">{t.table.categories.equity_30}</option>
                        <option value="mixed_15">{t.table.categories.mixed_15}</option>
                        <option value="other_0">{t.table.categories.other_0}</option>
                        <option value="custom">{t.table.categories.custom}</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-2 text-right w-20">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step={1}
                        value={pos.partialExemptionPct}
                        disabled={pos.category !== 'custom'}
                        onChange={(e) =>
                          onUpdatePosition(pos.id, {
                            partialExemptionPct: Number(e.target.value),
                          })
                        }
                        aria-label={t.table.cols.teilfreistellung}
                        className="w-16 px-2 py-1.5 text-right font-mono tabular-nums text-xs text-[#0F172A] bg-white border border-[#E2E8F0] rounded-md disabled:bg-[#F8FAFC] disabled:text-[#64748B] focus:outline-none focus:border-[#1E40AF]"
                      />
                    </td>
                    <td className="py-2.5 px-2 text-right w-28">
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={pos.startValue}
                        onChange={(e) =>
                          onUpdatePosition(pos.id, { startValue: Number(e.target.value) })
                        }
                        aria-label={t.table.cols.startValue}
                        className="w-24 px-2 py-1.5 text-right font-mono tabular-nums text-xs text-[#0F172A] bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#1E40AF]"
                      />
                    </td>
                    <td className="py-2.5 px-2 text-right w-28">
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={pos.endValue}
                        onChange={(e) =>
                          onUpdatePosition(pos.id, { endValue: Number(e.target.value) })
                        }
                        aria-label={t.table.cols.endValue}
                        className="w-24 px-2 py-1.5 text-right font-mono tabular-nums text-xs text-[#0F172A] bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#1E40AF]"
                      />
                    </td>
                    <td className="py-2.5 px-2 text-right w-24">
                      <input
                        type="number"
                        min={0}
                        step={10}
                        value={pos.distributions}
                        onChange={(e) =>
                          onUpdatePosition(pos.id, { distributions: Number(e.target.value) })
                        }
                        aria-label={t.table.cols.distributions}
                        className="w-20 px-2 py-1.5 text-right font-mono tabular-nums text-xs text-[#0F172A] bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#1E40AF]"
                      />
                    </td>
                    <td className="py-2.5 px-2 min-w-[132px]">
                      <select
                        value={pos.purchaseMonth}
                        onChange={(e) =>
                          onUpdatePosition(pos.id, { purchaseMonth: Number(e.target.value) })
                        }
                        aria-label={t.table.cols.purchaseMonth}
                        className="w-full px-2 py-1.5 font-mono tabular-nums text-xs text-[#334155] bg-white border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#1E40AF]"
                      >
                        {t.table.months.map((label, idx) => (
                          <option key={label} value={idx + 1}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-[#334155]">
                      {formatCurrency(calc.basisertrag, lang)}
                    </td>
                    <td
                      className={`py-2.5 px-2 text-right font-mono tabular-nums ${
                        calc.actualGain < 0 ? 'text-[#DC2626]' : 'text-[#334155]'
                      }`}
                    >
                      {formatCurrency(calc.actualGain, lang)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums font-medium text-[#1E40AF]">
                      {formatCurrency(calc.vorabpauschaleBeforePartialExemption, lang)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums font-semibold text-[#0F172A]">
                      {formatCurrency(calc.vorabpauschaleAfterTeilfreistellung, lang)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-[#059669]">
                      {formatCurrency(
                        calc.freistellungsauftragApplied + calc.verlustOffsetApplied,
                        lang
                      )}
                    </td>
                    <td
                      className={`py-2.5 px-2 text-right font-mono tabular-nums font-semibold ${
                        calc.verrechnungskontoCashRequired > 0.005
                          ? 'text-[#D97706]'
                          : 'text-[#059669]'
                      }`}
                    >
                      {formatCurrency(calc.verrechnungskontoCashRequired, lang)}
                    </td>
                    <td className="py-2.5 pl-2 text-right no-print whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onDuplicatePosition(pos.id)}
                        title={t.actions.duplicate}
                        aria-label={t.actions.duplicate}
                        className="p-1.5 text-[#64748B] hover:text-[#1E40AF] rounded-md hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemovePosition(pos.id)}
                        title={t.actions.remove}
                        aria-label={t.actions.remove}
                        className="p-1.5 text-[#64748B] hover:text-[#DC2626] rounded-md hover:bg-[#FEF2F2] transition-colors cursor-pointer ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0F172A]">
                <td className="py-3 pr-3" colSpan={3}>
                  {t.table.totalRow}
                </td>
                <td className="py-3 px-2 text-right font-mono tabular-nums">
                  {formatCurrency(summary.totalStartValue, lang)}
                </td>
                <td className="py-3 px-2 text-right font-mono tabular-nums">
                  {formatCurrency(summary.totalEndValue, lang)}
                </td>
                <td className="py-3 px-2 text-right font-mono tabular-nums">
                  {formatCurrency(summary.totalDistributions, lang)}
                </td>
                <td className="py-3 px-2" />
                <td className="py-3 px-2 text-right font-mono tabular-nums">
                  {formatCurrency(summary.totalBasisertrag, lang)}
                </td>
                <td className="py-3 px-2 text-right font-mono tabular-nums">
                  {formatCurrency(summary.totalActualGain, lang)}
                </td>
                <td className="py-3 px-2 text-right font-mono tabular-nums text-[#1E40AF]">
                  {formatCurrency(summary.totalVorabpauschaleBrutto, lang)}
                </td>
                <td className="py-3 px-2 text-right font-mono tabular-nums">
                  {formatCurrency(summary.totalAfterTeilfreistellung, lang)}
                </td>
                <td className="py-3 px-2 text-right font-mono tabular-nums text-[#059669]">
                  {formatCurrency(
                    summary.totalFreistellungsauftragApplied + summary.totalVerlustOffsetApplied,
                    lang
                  )}
                </td>
                <td
                  className={`py-3 px-2 text-right font-mono tabular-nums ${
                    summary.totalVerrechnungskontoCashRequired > 0.005
                      ? 'text-[#D97706]'
                      : 'text-[#059669]'
                  }`}
                >
                  {formatCurrency(summary.totalVerrechnungskontoCashRequired, lang)}
                </td>
                <td className="no-print" />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
};
