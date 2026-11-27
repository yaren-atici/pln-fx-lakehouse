"use client";

import { useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { GOLD_COLOR, formatMoney, formatPercent, formatShortDate, gold } from "@/lib/data";

export default function GoldChart() {
  const [unit, setUnit] = useState<"pln" | "usd">("pln");
  const key = unit === "pln" ? "gold_price_pln_per_g" : "gold_price_usd_per_oz";
  const rows = gold.filter((g) => g[key] !== null);

  const last = rows[rows.length - 1];
  const yearAgo = rows[Math.max(rows.length - 252, 0)];
  const yearChange = (last[key] as number) / (yearAgo[key] as number) - 1;

  return (
    <div className="rounded-2xl border border-paper-line bg-paper-raised p-5 md:p-7 dark:border-ink-line dark:bg-ink-raised">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-serif text-2xl font-medium">Gold</h3>
          <p className="mt-1 text-sm text-mist">NBP gold price, {formatPercent(yearChange, 1)} over the last year.</p>
        </div>
        <div className="text-right">
          <div className="numbers font-serif text-4xl font-medium" style={{ color: GOLD_COLOR }}>
            {formatMoney(last[key] as number)}
          </div>
          <div className="text-sm text-mist">{unit === "pln" ? "PLN per gram" : "USD per troy ounce"}</div>
        </div>
      </div>

      <div className="mt-4 flex gap-1" role="group" aria-label="Unit">
        <UnitButton active={unit === "pln"} onClick={() => setUnit("pln")}>PLN / g</UnitButton>
        <UnitButton active={unit === "usd"} onClick={() => setUnit("usd")}>USD / oz</UnitButton>
      </div>

      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={rows} margin={{ top: 5, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={GOLD_COLOR} stopOpacity={0.35} />
                <stop offset="100%" stopColor={GOLD_COLOR} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="price_date" tickFormatter={formatShortDate} minTickGap={50}
              tick={{ fill: "#8a9bb0", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis domain={["auto", "auto"]} width={56} tick={{ fill: "#8a9bb0", fontSize: 12 }}
              axisLine={false} tickLine={false} tickFormatter={(v: number) => v.toFixed(0)} />
            <Tooltip content={<GoldTooltip unit={unit} />} />
            <Area type="monotone" dataKey={key} stroke={GOLD_COLOR} strokeWidth={2} fill="url(#goldFill)" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function UnitButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-3 py-1 text-sm transition-colors ${
        active ? "bg-ink text-paper dark:bg-paper dark:text-ink" : "text-mist hover:text-ink dark:hover:text-paper"
      }`}
    >
      {children}
    </button>
  );
}

type TooltipProps = {
  active?: boolean;
  label?: string;
  payload?: { value: number }[];
  unit: "pln" | "usd";
};

function GoldTooltip({ active, label, payload, unit }: TooltipProps) {
  if (!active || !payload || payload.length === 0 || !label) return null;
  return (
    <div className="numbers rounded-lg border border-paper-line bg-paper-raised px-3 py-2 text-sm shadow-lg dark:border-ink-line dark:bg-ink">
      <div className="text-mist">{new Date(label).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</div>
      <div>
        {formatMoney(payload[0].value)} {unit === "pln" ? "PLN per gram" : "USD per ounce"}
      </div>
    </div>
  );
}
