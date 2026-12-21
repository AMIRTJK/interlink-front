import { useMemo } from "react";
import { GRID_COLOR, GRID_COL_STEP, GRID_ROW_STEP } from "./pageGridModel";

// Линии рисуем явными <line>, а не паттерном/градиентом: шаг дробный (≈24,19 и
// ≈36,28 px), и при заливке браузер размывает каждую вторую линию. Округление
// позиции к целому + 0.5 даёт чёткий хайрлайн, а сама позиция считается от
// i * step, поэтому накопленного дрейфа относительно линейки нет.
const gridLinePositions = (extent: number, step: number): number[] => {
  const out: number[] = [];
  for (let i = 0; i * step <= extent; i++) {
    const pos = Math.round(i * step) + 0.5;
    if (pos <= extent) out.push(pos);
  }
  return out;
};

export const PageGrid = ({
  left,
  top,
  width,
  height,
}: {
  left: number;
  top: number;
  width: number;
  height: number;
}) => {
  const cols = useMemo(() => gridLinePositions(width, GRID_COL_STEP), [width]);
  const rows = useMemo(() => gridLinePositions(height, GRID_ROW_STEP), [height]);

  if (width <= 0 || height <= 0) return null;

  return (
    <svg
      width={width}
      height={height}
      aria-hidden="true"
      style={{
        position: "absolute",
        left,
        top,
        display: "block",
        pointerEvents: "none",
        userSelect: "none",
      }}
    >
      {cols.map((x) => (
        <line key={`c${x}`} x1={x} y1={0} x2={x} y2={height} stroke={GRID_COLOR} />
      ))}
      {rows.map((y) => (
        <line key={`r${y}`} x1={0} y1={y} x2={width} y2={y} stroke={GRID_COLOR} />
      ))}
    </svg>
  );
};
