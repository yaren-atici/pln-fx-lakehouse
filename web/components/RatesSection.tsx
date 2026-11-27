"use client";

import { useState } from "react";
import HistoryChart from "@/components/HistoryChart";
import RateCards from "@/components/RateCards";

export default function RatesSection() {
  const [selected, setSelected] = useState(["EUR", "USD", "CHF"]);

  function toggle(code: string) {
    if (selected.includes(code)) {
      setSelected(selected.filter((c) => c !== code));
    } else {
      setSelected([...selected, code]);
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
      <h2 className="font-serif text-3xl font-medium md:text-4xl">How many złoty for one unit</h2>
      <p className="mt-2 max-w-xl text-mist">
        Click a currency to add it to the chart or remove it. The small line shows the last 60 working days.
      </p>
      <div className="mt-8">
        <RateCards selected={selected} onToggle={toggle} />
      </div>
      <div className="mt-4">
        {/* key resets the chart settings when the number of lines changes from one to many */}
        <HistoryChart key={selected.length > 1 ? "many" : "one"} selected={selected} />
      </div>
    </section>
  );
}
