import React from 'react';
import { LangCode } from '../config/seo';
import { TranslationBundle } from '../i18n/translations';
import { formatCurrency } from '../utils/formatters';
import { PortfolioSummary, TaxSettings } from '../utils/vorabEngine';

interface VorabChartSvgProps {
  summary: PortfolioSummary;
  settings: TaxSettings;
  t: TranslationBundle;
  lang: LangCode;
}

export const VorabChartSvg: React.FC<VorabChartSvgProps> = ({
  summary,
  settings,
  t,
  lang,
}) => {
  const bars = [
    {
      label: t.chart.basisertrag,
      value: summary.totalBasisertrag,
      color: '#64748B',
    },
    {
      label: t.chart.actualGain,
      value: Math.max(0, summary.totalActualGain),
      color: '#475569',
    },
    {
      label: t.chart.vorabBrutto,
      value: summary.totalVorabpauschaleBrutto,
      color: '#1E40AF',
    },
    {
      label: t.chart.afterTf,
      value: summary.totalAfterTeilfreistellung,
      color: '#3B82F6',
    },
    {
      label: t.chart.taxableBase,
      value: summary.totalTaxableBase,
      color: '#059669',
    },
    {
      label: t.chart.cashRequired,
      value: summary.totalVerrechnungskontoCashRequired,
      color: summary.totalVerrechnungskontoCashRequired > 0.005 ? '#D97706' : '#059669',
    },
  ];

  const maxVal = Math.max(100, ...bars.map((b) => b.value));
  const chartWidth = 680;
  const labelX = 8;
  const barStartX = 215;
  const maxBarWidth = 340;
  const rowHeight = 36;
  const topPad = 14;
  const svgHeight = topPad + bars.length * rowHeight + 12;

  const fsaTotal = Math.max(1, settings.freistellungsauftragTotal);
  const fsaOther = Math.min(fsaTotal, Math.max(0, settings.otherUsedAllowance));
  const fsaHere = Math.min(fsaTotal - fsaOther, summary.totalFreistellungsauftragApplied);
  const fsaFree = Math.max(0, fsaTotal - fsaOther - fsaHere);

  const otherPct = (fsaOther / fsaTotal) * 100;
  const herePct = (fsaHere / fsaTotal) * 100;
  const freePct = (fsaFree / fsaTotal) * 100;

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[#0F172A]">{t.chart.title}</h2>
        <p className="text-xs text-[#64748B] mt-0.5">{t.chart.subtitle}</p>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${svgHeight}`}
          className="w-full h-auto min-w-[480px]"
          role="img"
          aria-label={t.chart.title}
        >
          {bars.map((bar, idx) => {
            const y = topPad + idx * rowHeight;
            const width = Math.max(bar.value > 0 ? 4 : 0, (bar.value / maxVal) * maxBarWidth);
            return (
              <g key={bar.label} transform={`translate(0, ${y})`}>
                <text
                  x={labelX}
                  y={18}
                  fill="#334155"
                  fontSize="12"
                  fontWeight="500"
                  fontFamily="DM Sans, system-ui, sans-serif"
                >
                  {bar.label}
                </text>
                <rect
                  x={barStartX}
                  y={5}
                  width={maxBarWidth}
                  height={18}
                  rx={4}
                  fill="#F1F5F9"
                />
                <rect
                  x={barStartX}
                  y={5}
                  width={width}
                  height={18}
                  rx={4}
                  fill={bar.color}
                />
                <text
                  x={barStartX + maxBarWidth + 14}
                  y={18}
                  fill="#0F172A"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {formatCurrency(bar.value, lang)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-6 pt-5 border-t border-[#F1F5F9]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-[#0F172A]">{t.chart.fsaBarTitle}</span>
          <span className="text-xs font-mono tabular-nums text-[#64748B]">
            {formatCurrency(settings.freistellungsauftragTotal, lang)}
          </span>
        </div>

        <svg
          viewBox="0 0 600 22"
          className="w-full h-5 rounded-md overflow-hidden"
          role="img"
          aria-label={t.chart.fsaBarTitle}
        >
          <rect x="0" y="0" width="600" height="22" fill="#F1F5F9" />
          <rect x="0" y="0" width={(otherPct / 100) * 600} height="22" fill="#94A3B8" />
          <rect
            x={(otherPct / 100) * 600}
            y="0"
            width={(herePct / 100) * 600}
            height="22"
            fill="#1E40AF"
          />
          <rect
            x={((otherPct + herePct) / 100) * 600}
            y="0"
            width={(freePct / 100) * 600}
            height="22"
            fill="#059669"
          />
        </svg>

        <div className="mt-2.5 flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-[#475569]">
          <span>
            <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#1E40AF] align-middle mr-1.5" />
            {t.chart.fsaUsedHere}:{' '}
            <strong className="font-mono tabular-nums text-[#0F172A]">
              {formatCurrency(fsaHere, lang)}
            </strong>
          </span>
          <span>
            <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#94A3B8] align-middle mr-1.5" />
            {t.chart.fsaUsedOther}:{' '}
            <strong className="font-mono tabular-nums text-[#0F172A]">
              {formatCurrency(fsaOther, lang)}
            </strong>
          </span>
          <span>
            <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#059669] align-middle mr-1.5" />
            {t.chart.fsaRemaining}:{' '}
            <strong className="font-mono tabular-nums text-[#059669]">
              {formatCurrency(fsaFree, lang)}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
};
