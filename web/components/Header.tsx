"use client";

import { useEffect, useState } from "react";
import { formatDate, getLatestDate } from "@/lib/data";

export default function Header() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light") setDark(false);
    } catch {
      // localStorage can be blocked, then we keep the default
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  }, [dark]);

  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-6 md:px-8">
      <a href="#" className="font-serif text-2xl font-semibold tracking-tight">
        Złoty Watch
      </a>
      <div className="flex items-center gap-5 text-sm text-mist">
        <span className="hidden sm:inline">NBP rates from {formatDate(getLatestDate())}</span>
        <button
          onClick={() => setDark(!dark)}
          className="rounded-full border border-paper-line px-3 py-1.5 text-ink transition-colors hover:border-mist dark:border-ink-line dark:text-paper"
          aria-label="Switch colour theme"
        >
          {dark ? "Light mode" : "Dark mode"}
        </button>
      </div>
    </header>
  );
}
