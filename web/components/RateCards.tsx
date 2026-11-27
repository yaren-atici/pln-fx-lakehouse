"use client";

import Sparkline from "@/components/Sparkline";
import { CURRENCY_COLORS, CURRENCY_NAMES, MAIN_CURRENCIES, formatPercent, formatRate, history, latest } from "@/lib/data";

type Props = {
  selected: string[];
  onToggle: (code: string) => void;
};

export default function RateCards({ selected, onToggle }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {MAIN_CURRENCIES.map((code) => {
        const rate = latest.find((r) => r.currency_code === code);
        if (!rate) return null;

        const last60 = history.filter((h) => h.currency_code === code).slice(-60).map((h) => h.mid_rate_pln);
        const isSelected = selected.includes(code);
        const color = CURRENCY_COLORS[code];

        return (
          <button
            key={code}
            onClick={() => onToggle(code)}
            aria-pressed={isSelected}
            className={`rounded-xl border p-4 text-left transition-colors ${
              isSelected
                ? "bg-paper-raised dark:bg-ink-raised"
                : "border-paper-line opacity-60 hover:opacity-100 dark:border-ink-line"
            }`}
            style={isSelected ? { borderColor: color } : undefined}
          >
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-semibold" style={{ color }}>{code}</span>
              <span className="text-xs text-mist">{formatPercent(rate.change_1d)}</span>
            </div>
            <div className="text-xs text-mist">{CURRENCY_NAMES[code]}</div>
            <div className="numbers mt-3 text-2xl font-medium">{formatRate(rate.mid_rate_pln)}</div>
            <div className="mt-2">
              <Sparkline values={last60} color={color} />
            </div>
          </button>
        );
      })}
    </div>
  );
}
