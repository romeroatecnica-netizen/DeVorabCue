import React from 'react';
import { TranslationBundle } from '../i18n/translations';

interface DeVorabCueSvgProps {
  t: TranslationBundle;
}

export const DeVorabCueSvg: React.FC<DeVorabCueSvgProps> = ({ t }) => {
  const nodes = [
    {
      step: '01',
      title: 'Basisertrag',
      formula: 'Start × Basiszins × 0.7 × (m/12)',
      stroke: '#1E40AF',
      bg: '#EFF6FF',
    },
    {
      step: '02',
      title: 'Vorabpauschale',
      formula: 'max(0, min(Basisertrag, Gain) − Dist.)',
      stroke: '#334155',
      bg: '#F8FAFC',
    },
    {
      step: '03',
      title: 'Teilfreistellung',
      formula: '− 30% Equity / − 15% Mixed',
      stroke: '#1E40AF',
      bg: '#EFF6FF',
    },
    {
      step: '04',
      title: 'FSA & Verlusttopf',
      formula: '− Verlusttopf − Sparer-Pauschbetrag',
      stroke: '#059669',
      bg: '#ECFDF5',
    },
    {
      step: '05',
      title: 'Verrechnungskonto',
      formula: '× (25% AbgSt + 5.5% Soli + KiSt)',
      stroke: '#D97706',
      bg: '#FFFBEB',
    },
  ];

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 print-break-inside-avoid">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[#0F172A]">{t.chart.schemaTitle}</h2>
        <p className="text-xs text-[#64748B] mt-0.5">{t.chart.schemaSubtitle}</p>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 1060 118"
          className="w-full h-auto min-w-[780px]"
          role="img"
          aria-label={t.chart.schemaTitle}
        >
          <defs>
            <marker
              id="devorab-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
            </marker>
          </defs>

          {nodes.map((node, i) => {
            const x = i * 214 + 4;
            const boxW = 190;
            return (
              <g key={node.step}>
                <rect
                  x={x}
                  y={10}
                  width={boxW}
                  height={94}
                  rx={8}
                  fill={node.bg}
                  stroke={node.stroke}
                  strokeWidth="1.25"
                />
                <text
                  x={x + 12}
                  y={32}
                  fill={node.stroke}
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.step}
                </text>
                <text
                  x={x + 12}
                  y={52}
                  fill="#0F172A"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
                >
                  {node.title}
                </text>
                <text
                  x={x + 12}
                  y={76}
                  fill="#475569"
                  fontSize="10.5"
                  fontWeight="500"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.formula}
                </text>

                {i < nodes.length - 1 && (
                  <line
                    x1={x + boxW + 2}
                    y1={57}
                    x2={x + boxW + 19}
                    y2={57}
                    stroke="#94A3B8"
                    strokeWidth="1.5"
                    markerEnd="url(#devorab-arrow)"
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
};
