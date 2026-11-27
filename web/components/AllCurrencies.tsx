"use client";

import { useState } from "react";
import { formatPercent, formatRate, latest, type LatestRate } from "@/lib/data";

type SortKey = "currency_code" | "mid_rate_pln" | "change_30d" | "change_1y";

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "currency_code", label: "Currency" },
  { key: "mid_rate_pln", label: "Rate (PLN)" },
  { key: "change_30d", label: "30 days" },
  { key: "change_1y", label: "1 year" },
];

export default function AllCurrencies() {
  const [sortKey, setSortKey] = useState<SortKey>("change_1y");
  const [descending, setDescending] = useState(true);

  function sortBy(key: SortKey) {
    if (key === sortKey) {
      setDescending(!descending);
    } else {
      setSortKey(key);
      setDescending(true);
    }
  }

  const rows = [...latest].sort((a: LatestRate, b: LatestRate) => {
    const x = a[sortKey] ?? -Infinity;
    const y = b[sortKey] ?? -Infinity;
    const result = x < y ? -1 : x > y ? 1 : 0;
    return descending ? -result : result;
  });

  return (
    <div className="rounded-2xl border border-paper-line bg-paper-raised p-5 md:p-7 dark:border-ink-line dark:bg-ink-raised">
      <h3 className="font-serif text-2xl font-medium">Every currency NBP publishes</h3>
      <p className="mt-1 text-sm text-mist">
        Click a column to sort. A positive change means the currency got stronger against the złoty.
      </p>

      <div className="mt-5 max-h-[28rem] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-paper-raised text-left text-mist dark:bg-ink-raised">
            <tr>
              {COLUMNS.map((c, i) => (
                <th key={c.key} className={`pb-2 font-normal ${i > 0 ? "text-right" : ""}`}>
                  <button onClick={() => sortBy(c.key)} className="hover:text-ink dark:hover:text-paper">
                    {c.label}
                    {sortKey === c.key ? (descending ? " ↓" : " ↑") : ""}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.currency_code} className="border-t border-paper-line dark:border-ink-line">
                <td className="py-2">
                  <span className="font-semibold">{r.currency_code}</span>
                  <span className="ml-2 text-mist">{r.currency_name}</span>
                </td>
                <td className="py-2 text-right">{formatRate(r.mid_rate_pln)}</td>
                <td className="py-2 text-right">{formatPercent(r.change_30d, 1)}</td>
                <td className="py-2 text-right">{formatPercent(r.change_1y, 1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
