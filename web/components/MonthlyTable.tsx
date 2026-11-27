"use client";

import { useState } from "react";
import { CURRENCY_COLORS, MAIN_CURRENCIES, formatPercent, formatRate, monthly } from "@/lib/data";

export default function MonthlyTable() {
  const [code, setCode] = useState("EUR");
  const rows = monthly.filter((m) => m.currency_code === code).slice(-12).reverse();

  return (
    <div className="rounded-2xl border border-paper-line bg-paper-raised p-5 md:p-7 dark:border-ink-line dark:bg-ink-raised">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="font-serif text-2xl font-medium">Month by month</h3>
        <div className="flex gap-1" role="group" aria-label="Currency">
          {MAIN_CURRENCIES.map((c) => (
            <button
              key={c}
              onClick={() => setCode(c)}
              aria-pressed={code === c}
              className={`rounded-md px-2 py-1 text-sm font-semibold transition-opacity ${code === c ? "" : "opacity-40 hover:opacity-80"}`}
              style={{ color: CURRENCY_COLORS[c] }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <table className="mt-5 w-full text-sm">
        <thead className="text-left text-mist">
          <tr>
            <th className="pb-2 font-normal">Month</th>
            <th className="pb-2 text-right font-normal">Open</th>
            <th className="hidden pb-2 text-right font-normal sm:table-cell">Low</th>
            <th className="hidden pb-2 text-right font-normal sm:table-cell">High</th>
            <th className="pb-2 text-right font-normal">Close</th>
            <th className="pb-2 text-right font-normal">Change</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.month} className="border-t border-paper-line dark:border-ink-line">
              <td className="py-2">{new Date(r.month).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}</td>
              <td className="py-2 text-right">{formatRate(r.open_rate)}</td>
              <td className="hidden py-2 text-right sm:table-cell">{formatRate(r.low_rate)}</td>
              <td className="hidden py-2 text-right sm:table-cell">{formatRate(r.high_rate)}</td>
              <td className="py-2 text-right">{formatRate(r.close_rate)}</td>
              <td className="py-2 text-right">
                <ChangeBar value={r.month_change} color={CURRENCY_COLORS[code]} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// a small bar that shows the size of the change next to the number
function ChangeBar({ value, color }: { value: number; color: string }) {
  const width = Math.min(Math.abs(value) * 1000, 40);
  return (
    <span className="inline-flex items-center justify-end gap-2">
      <span className="inline-block h-1.5 rounded-full" style={{ width, backgroundColor: color, opacity: value < 0 ? 0.45 : 1 }} />
      <span className="w-14">{formatPercent(value)}</span>
    </span>
  );
}
