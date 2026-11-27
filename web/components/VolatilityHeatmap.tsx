"use client";

import { useState } from "react";
import { CURRENCY_COLORS, MAIN_CURRENCIES, monthly } from "@/lib/data";

// Each square is one month. A stronger colour means the rate moved more that month.
export default function VolatilityHeatmap() {
  const months = Array.from(new Set(monthly.map((m) => m.month))).slice(-24);
  const values = monthly.filter((m) => m.avg_volatility !== null).map((m) => m.avg_volatility as number);
  const minVolatility = Math.min(...values);
  const maxVolatility = Math.max(...values);
  const [hovered, setHovered] = useState<string | null>(null);

  function find(code: string, month: string) {
    return monthly.find((m) => m.currency_code === code && m.month === month);
  }

  return (
    <div className="rounded-2xl border border-paper-line bg-paper-raised p-5 md:p-7 dark:border-ink-line dark:bg-ink-raised">
      <h3 className="font-serif text-2xl font-medium">How much did each currency move?</h3>
      <p className="mt-1 text-sm text-mist">Average 30-day volatility per month, last 24 months.</p>

      <div className="mt-6 space-y-2">
        {MAIN_CURRENCIES.map((code) => (
          <div key={code} className="flex items-center gap-3">
            <span className="w-10 text-sm font-semibold" style={{ color: CURRENCY_COLORS[code] }}>{code}</span>
            <div className="grid flex-1 gap-[3px]" style={{ gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` }}>
              {months.map((month) => {
                const row = find(code, month);
                const strength = row?.avg_volatility ? (row.avg_volatility - minVolatility) / (maxVolatility - minVolatility || 1) : 0;
                const label = `${code} ${month.slice(0, 7)}: ${row?.avg_volatility ? (row.avg_volatility * 100).toFixed(1) + "%" : "no data"}`;
                return (
                  <div
                    key={month}
                    title={label}
                    onMouseEnter={() => setHovered(label)}
                    onMouseLeave={() => setHovered(null)}
                    className="h-6 rounded-[3px] md:h-7"
                    style={{ backgroundColor: CURRENCY_COLORS[code], opacity: 0.15 + strength * 0.85 }}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-between text-xs text-mist">
        <span>{months[0]?.slice(0, 7)}</span>
        <span aria-live="polite">{hovered ?? "Hover a square for details"}</span>
        <span>{months[months.length - 1]?.slice(0, 7)}</span>
      </div>
    </div>
  );
}
