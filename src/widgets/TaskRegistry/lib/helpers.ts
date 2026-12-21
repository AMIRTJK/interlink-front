import dayjs from "dayjs";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../model/constants";
import type { Priority, TaskStatus } from "../model/types";

export const formatDueDate = (iso: string) => {
  const date = new Date(iso);
  return date.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export const getPriorityMeta = (p: Priority) =>
  PRIORITY_OPTIONS.find((o) => o.value === p)!;

export const getStatusMeta = (s: TaskStatus) =>
  STATUS_OPTIONS.find((o) => o.value === s)!;

/** Короткий обратный отсчёт для строки таблицы/детали. */
export const getCountdown = (dueDate: string) => {
  const now = new Date().getTime();
  const target = new Date(dueDate).getTime();
  const diff = target - now;
  if (diff <= 0) return { text: "Просрочено", type: "overdue" as const };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (days > 0) return { text: `${days}д ${hours}ч`, type: "future" as const };
  return { text: `${hours}ч ${minutes}м`, type: "urgent" as const };
};

/** Живой обратный отсчёт до конца срока (с секундами). */
export const getFullCountdown = (dueDate: string) => {
  const target = new Date(dueDate);
  target.setHours(23, 59, 59, 999);
  const diff = target.getTime() - new Date().getTime();
  const absDiff = Math.abs(diff);
  const days = Math.floor(absDiff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((absDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((absDiff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((absDiff % (1000 * 60)) / 1000);

  const pad = (n: number) => String(n).padStart(2, "0");
  const timeStr = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  if (diff <= 0) {
    return {
      type: "overdue" as const,
      days,
      hours,
      minutes,
      seconds,
      text: `-${days}д ${timeStr}`,
    };
  }

  const type = diff < 1000 * 60 * 60 * 24 ? ("urgent" as const) : ("future" as const);
  return { type, days, hours, minutes, seconds, text: `${days}д ${timeStr}` };
};

const DATE_INPUT_FORMAT = "YYYY-MM-DD";

/**
 * Дата для поля ввода по локальному времени: `toISOString()` берёт UTC, и в
 * поясах восточнее UTC ночью подставлял бы вчерашний день.
 */
export const toLocalDateInput = (value?: string | Date) =>
  dayjs(value).format(DATE_INPUT_FORMAT);

/** «1 исполнитель», «3 исполнителя», «5 исполнителей». */
export const formatAssigneesCount = (count: number) => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} исполнитель`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} исполнителя`;
  }
  return `${count} исполнителей`;
};

export const signTimestamp = () =>
  new Date().toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
