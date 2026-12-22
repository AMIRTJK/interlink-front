import { PX_PER_CM } from "@entities/correspondence";

// Сетка как в Word («Вид → Сетка»): шаг сетки 0,32 см, на экране показывается
// каждая 2-я вертикальная и каждая 3-я горизонтальная линия.
export const GRID_STEP_CM = 0.32;
export const GRID_VERTICAL_EVERY = 2;
export const GRID_HORIZONTAL_EVERY = 3;
export const GRID_COL_STEP = GRID_STEP_CM * GRID_VERTICAL_EVERY * PX_PER_CM;
export const GRID_ROW_STEP = GRID_STEP_CM * GRID_HORIZONTAL_EVERY * PX_PER_CM;
export const GRID_COLOR = "rgba(148,163,184,0.5)";

// Привязка объектов идёт к БАЗОВОМУ шагу сетки (0,32 см), а не к видимым линиям.
export const GRID_SNAP_STEP = GRID_STEP_CM * PX_PER_CM;

export const snapToGrid = (value: number, step: number): number =>
  Math.round(value / step) * step;
