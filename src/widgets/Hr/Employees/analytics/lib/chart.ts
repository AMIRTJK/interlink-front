import { REST_COLOR, seriesColor, type IChartPoint } from "../model";

const DONUT_LIMIT = 7;

export const sumValues = (points: IChartPoint[]): number =>
  points.reduce((sum, { value }) => sum + value, 0);

export const maxValue = (points: IChartPoint[]): number =>
  points.reduce((top, { value }) => Math.max(top, value), 0);

/** Высота относительно наибольшего значения: 0…1, при одних нулях — 0. */
export const toRatio = (value: number, max: number): number =>
  max > 0 ? Math.max(0, value) / max : 0;

export const pointColor = (point: IChartPoint, index: number): string =>
  point.color ?? seriesColor(index);

/** Хвост средних — среднее с учётом числа людей, остальных значений — сумма. */
const mergeTail = (tail: IChartPoint[]): IChartPoint => {
  const isAverage = tail.every(({ weight }) => weight !== undefined);
  const weight = tail.reduce((sum, point) => sum + (point.weight ?? 0), 0);
  const weighted = tail.reduce((sum, point) => sum + point.value * (point.weight ?? 0), 0);
  return {
    key: "__rest",
    label: isAverage ? `Остальные, среднее (${tail.length})` : `Остальные (${tail.length})`,
    value: isAverage ? weighted / Math.max(1, weight) : sumValues(tail),
    color: REST_COLOR,
  };
};

/** Кольцо читается до семи долей, поэтому мелкие сворачиваются в «Остальные». */
export const collapseTail = (points: IChartPoint[]): IChartPoint[] => {
  if (points.length <= DONUT_LIMIT) return points;
  const sorted = [...points].sort((a, b) => b.value - a.value);
  return [...sorted.slice(0, DONUT_LIMIT - 1), mergeTail(sorted.slice(DONUT_LIMIT - 1))];
};

export interface IDonutSegment {
  key: string;
  color: string;
  /** Доли окружности: 0…1. */
  start: number;
  length: number;
}

export const buildSegments = (points: IChartPoint[]): IDonutSegment[] => {
  const total = sumValues(points);
  if (total <= 0) return [];
  let start = 0;
  return points.flatMap((point, index) => {
    const length = Math.max(0, point.value) / total;
    const segment = { key: point.key, color: pointColor(point, index), start, length };
    start += length;
    return length > 0 ? [segment] : [];
  });
};
