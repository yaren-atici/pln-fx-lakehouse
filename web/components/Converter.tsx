"use client";

import { useState } from "react";
import Rosette from "@/components/Rosette";
import { CURRENCY_COLORS, formatMoney, formatRate, latest } from "@/lib/data";

export default function Converter() {
  const [amount, setAmount] = useState("100");
  const [code, setCode] = useState("EUR");
  const [toPln, setToPln] = useState(true);

  const rate = latest.find((r) => r.currency_code === code)?.mid_rate_pln ?? 1;
  const value = Number(amount.replace(",", ".")) || 0;
  const result = toPln ? value * rate : value / rate;

  const fromLabel = toPln ? code : "PLN";
  const toLabel = toPln ? "PLN" : code;
  const color = CURRENCY_COLORS[code] ?? "#8a9bb0";

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-6 md:grid-cols-[1.2fr_1fr] md:px-8 md:pt-12">
      <div>
        <h1 className="max-w-xl font-serif text-5xl leading-[1.05] font-medium tracking-tight md:text-7xl">
          What is the złoty worth today?
        </h1>
        <p className="mt-5 max-w-md text-lg text-mist">
          Official mid rates from the National Bank of Poland. I refresh the data by hand, so check the date at the top.
        </p>

        <div className="mt-10 rounded-2xl border border-paper-line bg-paper-raised p-5 md:p-7 dark:border-ink-line dark:bg-ink-raised">
          <div className="flex flex-wrap items-center gap-3">
            <label className="sr-only" htmlFor="amount">Amount</label>
            <input
              id="amount"
              type="number"
              inputMode="decimal"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-36 rounded-lg border border-paper-line bg-transparent px-3 py-2 text-2xl font-medium dark:border-ink-line"
            />

            {toPln ? (
              <CurrencySelect code={code} onChange={setCode} />
            ) : (
              <span className="px-2 text-2xl font-medium">PLN</span>
            )}

            <button
              onClick={() => setToPln(!toPln)}
              className="rounded-full border border-paper-line px-3 py-2 text-sm text-mist transition-colors hover:text-ink dark:border-ink-line dark:hover:text-paper"
              aria-label="Swap currencies"
            >
              ⇄ swap
            </button>

            {toPln ? (
              <span className="px-2 text-2xl font-medium">PLN</span>
            ) : (
              <CurrencySelect code={code} onChange={setCode} />
            )}
          </div>

          <p className="mt-6 font-serif text-5xl font-medium md:text-6xl" style={{ color }} aria-live="polite">
            {formatMoney(result)} <span className="text-3xl md:text-4xl">{toLabel === "PLN" ? "zł" : toLabel}</span>
          </p>
          <p className="mt-2 text-sm text-mist">
            {formatMoney(value)} {fromLabel} at 1 {code} = {formatRate(rate)} PLN
          </p>
        </div>
      </div>

      <div className="mx-auto aspect-square w-full max-w-xs md:max-w-md">
        <Rosette highlight={code} />
      </div>
    </section>
  );
}

function CurrencySelect({ code, onChange }: { code: string; onChange: (code: string) => void }) {
  return (
    <>
      <label className="sr-only" htmlFor="currency">Currency</label>
      <select
        id="currency"
        value={code}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-paper-line bg-transparent px-3 py-2 text-2xl font-medium dark:border-ink-line dark:[&>option]:bg-ink"
      >
        {latest.map((r) => (
          <option key={r.currency_code} value={r.currency_code}>
            {r.currency_code}
          </option>
        ))}
      </select>
    </>
  );
}
