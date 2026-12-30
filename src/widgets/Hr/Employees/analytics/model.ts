import {
  ChartColumn,
  ChartLine,
  ChartPie,
  Cylinder,
  type LucideIcon,
  Table2,
} from "lucide-react";

/** Единый формат данных: его понимает любой вид графика. */
export interface IChartPoint {
  key: string;
  label: string;
  value: number;
  /** Смысловой цвет (статусы); без него цвет берётся из палитры по порядку. */
  color?: string;
  /** Сколько человек усреднено в значении; есть только у средних. */
  weight?: number;
}

/** Люди и дни — числом, деньги — всегда вместе со своей валютой. */
export type TUnit = "count" | { currency: string };
export type TChartView = "bars" | "cylinders" | "donut" | "line" | "table";
export type TSection = "all" | "structure" | "people" | "time";
export type TSalaryMode = "top" | "bottom" | "all" | "departments";
export type TCardKey =
  | "statuses"
  | "departments"
  | "positions"
  | "salary"
  | "gender"
  | "age"
  | "hires"
  | "tenure"
  | "timesheet";

export interface IChartProps {
  points: IChartPoint[];
  unit: TUnit;
  /** Доля осмысленна только там, где значения складываются в целое. */
  hasShare: boolean;
  center: { value: string; caption: string };
  onActive: (point: IChartPoint | null) => void;
}

export interface ICardData extends Omit<IChartProps, "onActive"> {
  key: TCardKey;
  title: string;
  subtitle: string;
  footer: { label: string; value: string };
  emptyText: string;
  isDemo?: boolean;
}

export const CHART_VIEWS: { value: TChartView; label: string; Icon: LucideIcon }[] = [
  { value: "bars", label: "Столбцы", Icon: ChartColumn },
  { value: "cylinders", label: "Цилиндры", Icon: Cylinder },
  { value: "donut", label: "Кольцо", Icon: ChartPie },
  { value: "line", label: "Линия", Icon: ChartLine },
  { value: "table", label: "Таблица", Icon: Table2 },
];

export const SECTIONS: { value: TSection; label: string }[] = [
  { value: "all", label: "Всё" },
  { value: "structure", label: "Структура" },
  { value: "people", label: "Люди" },
  { value: "time", label: "Стаж и время" },
];

export const CARD_SECTION: Record<TCardKey, Exclude<TSection, "all">> = {
  statuses: "structure",
  departments: "structure",
  positions: "structure",
  salary: "structure",
  gender: "people",
  age: "people",
  hires: "time",
  tenure: "time",
  timesheet: "time",
};

export const DEFAULT_VIEWS: Record<TCardKey, TChartView> = {
  statuses: "donut",
  departments: "bars",
  positions: "table",
  salary: "bars",
  gender: "donut",
  age: "cylinders",
  hires: "line",
  tenure: "bars",
  timesheet: "cylinders",
};

export const SALARY_MODES: { value: TSalaryMode; label: string }[] = [
  { value: "top", label: "Топ 10" },
  { value: "bottom", label: "Нижние 10" },
  { value: "all", label: "Все" },
  { value: "departments", label: "По отделам" },
];

const ACCENT_COLOR = "var(--th-accent-500)";
const VIOLET = "#8b5cf6";
const TEAL = "#14b8a6";
const AMBER = "#eba534";
const ROSE = "#f0506e";
const SKY = "#38b6e6";

const SERIES_COLORS = [ACCENT_COLOR, VIOLET, TEAL, AMBER, ROSE, SKY];

export const seriesColor = (index: number): string =>
  SERIES_COLORS[index % SERIES_COLORS.length] ?? ACCENT_COLOR;

export const REST_COLOR = "#94a3b8";

export const STATUS_COLORS: Record<string, string> = {
  active: "#10b981",
  vacation: "#f43f5e",
  business_trip: "#f59e0b",
  remote: SKY,
  probation: VIOLET,
};

/** Начало и конец цветной полоски показателя, по порядку карточек. */
export const METRIC_GRADIENTS: [string, string][] = [
  [ACCENT_COLOR, VIOLET],
  [VIOLET, TEAL],
  [TEAL, AMBER],
  [AMBER, ROSE],
  [ROSE, SKY],
  [SKY, ACCENT_COLOR],
];

export const DEMO_LABEL = "Демо · бэкенда нет";

/** Подсказки выше окна HrDialog (z-9998), а поповер фильтров — ниже его списков. */
export const TOOLTIP_Z_INDEX = 10000;
export const POPOVER_Z_INDEX = 9999;
