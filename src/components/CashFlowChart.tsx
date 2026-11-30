import React, { useMemo, useState } from 'react';
import { Transaction } from '../types/bank';
import { formatCompactCurrency, formatCurrency } from '../utils/formatters';

interface CashFlowChartProps {
  transactions: Transaction[];
}

interface MonthDatum {
  key: string;
  label: string;
  inflow: number;
  outflow: number;
}

const BASELINE_MONTHS: { key: string; label: string; baseInflow: number; baseOutflow: number }[] = [
  { key: '2026-06', label: 'Jun', baseInflow: 12900, baseOutflow: 6840 },
  { key: '2026-07', label: 'Jul', baseInflow: 13200, baseOutflow: 7420 },
  { key: '2026-08', label: 'Aug', baseInflow: 6450, baseOutflow: 6190 },
  { key: '2026-09', label: 'Sep', baseInflow: 6450, baseOutflow: 5980 },
  { key: '2026-10', label: 'Oct', baseInflow: 6450, baseOutflow: 4820 },
  { key: '2026-11', label: 'Nov', baseInflow: 0, baseOutflow: 0 },
];

export const CashFlowChart: React.FC<CashFlowChartProps> = ({ transactions }) => {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const data: MonthDatum[] = useMemo(() => {
    const map: Record<string, { inflow: number; outflow: number }> = {};
    for (const m of BASELINE_MONTHS) {
      map[m.key] = { inflow: m.baseInflow, outflow: m.baseOutflow };
    }

    for (const tx of transactions) {
      if (tx.category === 'Internal Transfer' || tx.status === 'Declined') continue;
      const monthKey = tx.date.slice(0, 7);
      if (!map[monthKey]) continue;
      if (tx.direction === 'credit') {
        map[monthKey].inflow += tx.amount;
      } else {
        map[monthKey].outflow += tx.amount;
      }
    }

    return BASELINE_MONTHS.map((m) => ({
      key: m.key,
      label: m.label,
      inflow: map[m.key].inflow,
      outflow: map[m.key].outflow,
    }));
  }, [transactions]);

  const maxVal = useMemo(() => {
    const peak = Math.max(...data.flatMap((d) => [d.inflow, d.outflow]), 5000);
    return Math.ceil(peak / 5000) * 5000;
  }, [data]);

  const activeItem = data.find((d) => d.key === selectedKey) || data[data.length - 1];

  const chartHeight = 180;
  const chartWidth = 540;
  const padLeft = 52;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 26;
  const innerWidth = chartWidth - padLeft - padRight;
  const innerHeight = chartHeight - padTop - padBottom;

  const yTicks = [0, maxVal * 0.5, maxVal];

  return (
    <section className="rounded-2xl border border-white/10 bg-[#1E1E22] p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-white/10">
        <div>
          <h2 className="font-display text-sm font-semibold text-white">
            Cash Flow
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            6-month inflows vs. spending ({activeItem.label} 2026)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs tabular-nums">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#AB9FF2]" />
            <span className="text-zinc-400">In</span>
            <span className="font-mono font-medium text-white">
              {formatCurrency(activeItem.inflow)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-xs bg-zinc-600" />
            <span className="text-zinc-400">Out</span>
            <span className="font-mono font-medium text-white">
              {formatCurrency(activeItem.outflow)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 w-full">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Six-month cash flow grouped bar chart"
        >
          {yTicks.map((tick) => {
            const y = padTop + innerHeight - (tick / maxVal) * innerHeight;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={chartWidth - padRight}
                  y2={y}
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-zinc-500 text-[11px] font-mono tabular-nums"
                >
                  {formatCompactCurrency(tick)}
                </text>
              </g>
            );
          })}

          {data.map((datum, idx) => {
            const slotWidth = innerWidth / data.length;
            const groupCenter = padLeft + idx * slotWidth + slotWidth / 2;
            const barWidth = 18;
            const barGap = 4;

            const inflowHeight = Math.max(3, (datum.inflow / maxVal) * innerHeight);
            const outflowHeight = Math.max(3, (datum.outflow / maxVal) * innerHeight);

            const inflowY = padTop + innerHeight - inflowHeight;
            const outflowY = padTop + innerHeight - outflowHeight;
            const isActive = activeItem.key === datum.key;

            return (
              <g
                key={datum.key}
                onMouseEnter={() => setSelectedKey(datum.key)}
                onClick={() => setSelectedKey(datum.key)}
                className="cursor-pointer"
              >
                <rect
                  x={groupCenter - slotWidth * 0.42}
                  y={padTop}
                  width={slotWidth * 0.84}
                  height={innerHeight + 24}
                  rx="8"
                  fill={isActive ? 'rgba(255,255,255,0.04)' : 'transparent'}
                />
                <rect
                  x={groupCenter - barWidth - barGap / 2}
                  y={inflowY}
                  width={barWidth}
                  height={inflowHeight}
                  rx="4"
                  fill={isActive ? '#BFB6F7' : '#AB9FF2'}
                />
                <rect
                  x={groupCenter + barGap / 2}
                  y={outflowY}
                  width={barWidth}
                  height={outflowHeight}
                  rx="4"
                  fill={isActive ? '#71717A' : '#3F3F46'}
                />
                <text
                  x={groupCenter}
                  y={padTop + innerHeight + 18}
                  textAnchor="middle"
                  className={`text-[12px] font-medium ${
                    isActive ? 'fill-white' : 'fill-zinc-400'
                  }`}
                >
                  {datum.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
};
