"use client";

import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CURRENCY_COLORS, formatShortDate, history } from "@/lib/data";

const RANGES = [
  { label: "1M", days: 31 },
  { label: "3M", days: 92 },
  { label: "6M", days: 183 },
  { label: "1Y", days: 365 },
  { label: "3Y", days: 1095 },
];

type ChartRow = { date: string; [code: string]: number | string };

function buildRows(selected: string[], days: number, asIndex: boolean) {
  const lastDate = new Date(history[history.length - 1].rate_date);
  const firstDate = new Date(lastDate);
  firstDate.setDate(firstDate.getDate() - days);

  // one row per date, one column per currency
  const byDate = new Map<string, ChartRow>();
  const firstValue: Record<string, number> = {};

  for (const row of history) {
    if (!selected.includes(row.currency_code)) continue;
    if (new Date(row.rate_date) < firstDate) continue;

    if (firstValue[row.currency_code] === undefined) {
      firstValue[row.currency_code] = row.mid_rate_pln;
    }
    const value = asIndex ? (row.mid_rate_pln / firstValue[row.currency_code]) * 100 : row.mid_rate_pln;

    if (!byDate.has(row.rate_date)) byDate.set(row.rate_date, { date: row.rate_date });
    byDate.get(row.rate_date)![row.currency_code] = value;
  }
  return Array.from(byDate.values());
}

export default function HistoryChart({ selected }: { selected: string[] }) {
  const [days, setDays] = useState(365);
  const [asIndex, setAsIndex] = useState(selected.length > 1);
  const rows = buildRows(selected, days, asIndex);

  return (
    <div className="rounded-2xl border border-paper-line bg-paper-raised p-5 md:p-7 dark:border-ink-line dark:bg-ink-raised">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex rounded-full border border-paper-line p-1 dark:border-ink-line" role="group" aria-label="Time range">
          {RANGES.map((r) => (
            <button
              key={r.label}
              onClick={() => setDays(r.days)}
              aria-pressed={days === r.days}
              className={`rounded-full px-3 py-1 text-sm transition-colors ${
                days === r.days ? "bg-ink text-paper dark:bg-paper dark:text-ink" : "text-mist hover:text-ink dark:hover:text-paper"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-mist">
          <input type="checkbox" checked={asIndex} onChange={(e) => setAsIndex(e.target.checked)} className="accent-[#4c7be0]" />
          Compare from the same start (100)
        </label>
      </div>

      {selected.length === 0 ? (
        <p className="py-24 text-center text-mist">Pick a currency above to see its history.</p>
      ) : (
        <div className="mt-6 h-80 md:h-96">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="currentColor" strokeOpacity={0.08} vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={formatShortDate}
                minTickGap={40}
                tick={{ fill: "#8a9bb0", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={["auto", "auto"]}
                tick={{ fill: "#8a9bb0", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={56}
                tickFormatter={(v: number) => (asIndex ? v.toFixed(0) : v.toFixed(2))}
              />
              <Tooltip content={<ChartTooltip asIndex={asIndex} />} />
              {selected.map((code) => (
                <Line
                  key={code}
                  type="monotone"
                  dataKey={code}
                  stroke={CURRENCY_COLORS[code]}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

type TooltipProps = {
  active?: boolean;
  label?: string;
  payload?: { dataKey: string; value: number; color: string }[];
  asIndex: boolean;
};

function ChartTooltip({ active, label, payload, asIndex }: TooltipProps) {
  if (!active || !payload || payload.length === 0 || !label) return null;
  return (
    <div className="numbers rounded-lg border border-paper-line bg-paper-raised px-3 py-2 text-sm shadow-lg dark:border-ink-line dark:bg-ink">
      <div className="mb-1 text-mist">{new Date(label).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex justify-between gap-6">
          <span style={{ color: p.color }}>{p.dataKey}</span>
          <span>{asIndex ? p.value.toFixed(1) : p.value.toFixed(4)}</span>
        </div>
      ))}
    </div>
  );
}
