// Data files are created by `plnfx export` (see src/plnfx/export.py)
import latestJson from "@/data/latest.json";
import historyJson from "@/data/history.json";
import monthlyJson from "@/data/monthly.json";
import goldJson from "@/data/gold.json";

export type LatestRate = {
  currency_code: string;
  currency_name: string;
  rate_date: string;
  mid_rate_pln: number;
  change_1d: number | null;
  change_7d: number | null;
  change_30d: number | null;
  change_1y: number | null;
  ytd_change: number | null;
  volatility_30d: number | null;
  is_main_currency: boolean;
};

export type HistoryRow = {
  rate_date: string;
  currency_code: string;
  mid_rate_pln: number;
};

export type MonthlyRow = {
  currency_code: string;
  month: string;
  open_rate: number;
  high_rate: number;
  low_rate: number;
  close_rate: number;
  month_change: number;
  avg_volatility: number | null;
};

export type GoldRow = {
  price_date: string;
  gold_price_pln_per_g: number;
  gold_price_usd_per_oz: number | null;
};

export const latest = latestJson as LatestRate[];
export const history = historyJson as HistoryRow[];
export const monthly = monthlyJson as MonthlyRow[];
export const gold = goldJson as GoldRow[];

export const MAIN_CURRENCIES = ["EUR", "USD", "GBP", "CHF", "TRY"];

// colours taken from banknote inks, one per currency
export const CURRENCY_COLORS: Record<string, string> = {
  EUR: "#4c7be0",
  USD: "#2fa36b",
  GBP: "#9a6bd6",
  CHF: "#e0574a",
  TRY: "#e8923a",
};

export const CURRENCY_NAMES: Record<string, string> = {
  EUR: "Euro",
  USD: "US dollar",
  GBP: "British pound",
  CHF: "Swiss franc",
  TRY: "Turkish lira",
};

export const GOLD_COLOR = "#c9a227";

export function getLatestDate() {
  return latest[0]?.rate_date ?? "";
}

export function formatRate(value: number) {
  return value.toLocaleString("en-GB", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
}

export function formatMoney(value: number) {
  return value.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatPercent(value: number | null, digits = 2) {
  if (value === null || value === undefined) return "–";
  const sign = value > 0 ? "+" : "";
  return `${sign}${(value * 100).toFixed(digits)}%`;
}

export function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function formatShortDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
