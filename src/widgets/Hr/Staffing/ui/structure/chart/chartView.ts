import { NODE_H, NODE_W, type IChartLayout } from "./layout";

export interface IChartView {
  x: number;
  y: number;
  k: number;
  /** Плавно доезжать до положения: кнопки масштаба и показ карточки. */
  isSmooth: boolean;
}

export interface ISize {
  width: number;
  height: number;
}

export const MIN_ZOOM = 0.2;
export const MAX_ZOOM = 1.6;
export const START_MIN_ZOOM = 0.55;

export const zoomAt = (
  view: IChartView,
  point: { x: number; y: number },
  zoom: number,
  isSmooth: boolean,
): IChartView => {
  const k = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
  const ratio = k / view.k;
  return {
    k,
    x: point.x - (point.x - view.x) * ratio,
    y: point.y - (point.y - view.y) * ratio,
    isSmooth,
  };
};

export const fitView = (
  layout: IChartLayout,
  { width, height }: ISize,
  minZoom: number,
  isSmooth: boolean,
): IChartView => {
  const whole = Math.min(width / layout.width, height / layout.height);
  const k = Math.min(1, Math.max(minZoom, whole));
  // Если целиком схема получается нечитаемой, в центр ставим середину верхнего ряда.
  const top = Math.min(...layout.nodes.map((node) => node.y));
  const lefts = layout.nodes.filter((node) => node.y === top).map((node) => node.x);
  const centreX =
    k > whole && lefts.length > 0
      ? (Math.min(...lefts) + Math.max(...lefts) + NODE_W) / 2
      : layout.width / 2;
  return {
    k,
    x: width / 2 - centreX * k,
    y: k > whole ? 0 : Math.max(0, (height - layout.height * k) / 2),
    isSmooth,
  };
};

/** Ставит карточку в центр, если она видна не целиком. */
export const revealNode = (
  view: IChartView,
  layout: IChartLayout,
  { width, height }: ISize,
  id: string,
): IChartView => {
  const node = layout.nodes.find(({ unit }) => unit.id === id);
  if (!node) return view;
  const { k } = view;
  const left = node.x * k + view.x;
  const top = node.y * k + view.y;
  const isInside =
    left >= 0 && top >= 0 && left + NODE_W * k <= width && top + node.height * k <= height;
  if (isInside) return view;
  return {
    k,
    x: width / 2 - (node.x + NODE_W / 2) * k,
    y: height / 2 - (node.y + NODE_H / 2) * k,
    isSmooth: true,
  };
};
