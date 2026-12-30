import { CURRENCY_SYMBOLS, money } from "../../model";
import type { TUnit } from "../model";

const COMPACT_FROM = 10_000;
const COMPACT = new Intl.NumberFormat("ru-RU", { notation: "compact", maximumFractionDigits: 1 });

export const formatFull = (value: number, unit: TUnit): string =>
  unit === "count" ? value.toLocaleString("ru-RU") : money(Math.round(value), unit.currency);

export const currencySymbol = (currency: string): string => CURRENCY_SYMBOLS[currency] ?? currency;

/** Подпись над столбцом: места мало, поэтому «12,5 тыс.» и без знака валюты. */
export const formatShort = (value: number): string =>
  Math.abs(value) >= COMPACT_FROM
    ? COMPACT.format(value)
    : Math.round(value).toLocaleString("ru-RU");

export const formatYears = (years: number | null): string =>
  years === null
    ? "—"
    : years.toLocaleString("ru-RU", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const shareOf = (value: number, total: number): number => (total > 0 ? value / total : 0);

export const formatShare = (value: number, total: number): string => {
  const percent = shareOf(value, total) * 100;
  return percent > 0 && percent < 1 ? "<1%" : `${Math.round(percent)}%`;
};

export const monthTitle = (): string => {
  const now = new Date();
  const month = now.toLocaleDateString("ru-RU", { month: "long" });
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${now.getFullYear()}`;
};
