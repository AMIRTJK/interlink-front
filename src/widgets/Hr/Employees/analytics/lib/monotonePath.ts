interface IPoint {
  x: number;
  y: number;
}

/** Наклон в точке; на пиках и впадинах — ноль, иначе кривая выйдет за значения. */
const slopeAt = (points: IPoint[], index: number): number => {
  const point = points[index];
  const prev = points[index - 1];
  const next = points[index + 1];
  if (!point) return 0;
  const left = prev ? (point.y - prev.y) / (point.x - prev.x) : null;
  const right = next ? (next.y - point.y) / (next.x - point.x) : null;
  if (left === null) return right ?? 0;
  if (right === null) return left;
  if (left * right <= 0) return 0;
  return (2 * left * right) / (left + right);
};

/**
 * Гладкая кривая через все точки. Монотонная между соседними: обычный сплайн
 * рядом с нулём «ныряет» в отрицательные значения.
 */
export const monotonePath = (points: IPoint[]): string =>
  points
    .map((point, index) => {
      const prev = points[index - 1];
      if (!prev) return `M${point.x},${point.y}`;
      const step = (point.x - prev.x) / 3;
      const y1 = prev.y + slopeAt(points, index - 1) * step;
      const y2 = point.y - slopeAt(points, index) * step;
      return `C${prev.x + step},${y1} ${point.x - step},${y2} ${point.x},${point.y}`;
    })
    .join(" ");
