import type { IPlacement, TBlock } from "../model";

const SHEET_WIDTH_MM = 210;
const SHEET_HEIGHT_MM = 297;
const MARGIN_MM = 20;
const MARGIN_X = (MARGIN_MM / SHEET_WIDTH_MM) * 100;
const MARGIN_Y = (MARGIN_MM / SHEET_HEIGHT_MM) * 100;
/** Расстояние прилипания, в процентах листа. */
const SNAP_DISTANCE = 1.2;

/** Погрешность округления, с которой блок ещё считается стоящим на линии. */
const ALIGN_TOLERANCE = 0.05;
const GAP_TOLERANCE = 0.2;
const OVERFLOW_TOLERANCE = 0.3;

export interface IGuide {
  axis: "x" | "y";
  edge: "start" | "center" | "end";
  /** Место направляющей, в процентах листа. */
  at: number;
}

/** Место блока на листе, в процентах его ширины и высоты. */
export interface IBlockRect extends IPlacement {
  height: number;
}

export type TBlockRects = Record<string, IBlockRect>;

export interface IGap {
  side: "above" | "below";
  /** Середина общей части блоков по горизонтали, в процентах листа. */
  x: number;
  /** Край выбранного блока, от которого отмерен зазор. */
  y: number;
  millimeters: number;
}

export interface IBlockMetrics {
  sheet: HTMLElement;
  placement: IPlacement;
  /** Высота блока в процентах высоты листа. */
  height: number;
}

export const getFrameId = (blockId: string) => `hr-sheet-frame-${blockId}`;
export const getBlockItemId = (blockId: string) => `hr-blank-block-${blockId}`;

export const toMillimeters = ({ x, y }: IPlacement) => ({
  x: Math.round((x / 100) * SHEET_WIDTH_MM),
  y: Math.round((y / 100) * SHEET_HEIGHT_MM),
});

const round = (value: number) => Math.round(value * 100) / 100;

/** Удерживает блок в границах листа. */
export const clampPlacement = ({ x, y, width }: IPlacement, height: number): IPlacement => ({
  width: round(width),
  x: round(Math.min(Math.max(0, 100 - width), Math.max(0, x))),
  y: round(Math.min(Math.max(0, 100 - height), Math.max(0, y))),
});

export const shiftPlacement = (
  { placement, height }: IBlockMetrics,
  dxMm: number,
  dyMm: number,
) =>
  clampPlacement(
    {
      ...placement,
      x: placement.x + (dxMm / SHEET_WIDTH_MM) * 100,
      y: placement.y + (dyMm / SHEET_HEIGHT_MM) * 100,
    },
    height,
  );

/** Где должен начинаться отрезок, чтобы встать на линии полей и центра листа. */
const getAxisLines = (size: number, margin: number) =>
  [
    { edge: "center", start: 50 - size / 2, at: 50 },
    { edge: "start", start: margin, at: margin },
    { edge: "end", start: 100 - margin - size, at: 100 - margin },
  ] as const;

/** Ближайшая из линий «начало поля — центр — конец поля» для отрезка. */
const snapAxis = (start: number, size: number, margin: number) => {
  let best: { start: number; at: number } | null = null;
  let bestDistance = SNAP_DISTANCE;
  for (const candidate of getAxisLines(size, margin)) {
    const distance = Math.abs(candidate.start - start);
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
};

export const snapPlacement = (raw: IPlacement, height: number) => {
  const inside = clampPlacement(raw, height);
  const snapX = snapAxis(inside.x, inside.width, MARGIN_X);
  const snapY = snapAxis(inside.y, height, MARGIN_Y);
  return clampPlacement(
    { ...inside, x: snapX?.start ?? inside.x, y: snapY?.start ?? inside.y },
    height,
  );
};

const alignAxis = (axis: IGuide["axis"], start: number, size: number, margin: number): IGuide[] =>
  getAxisLines(size, margin)
    .filter((line) => Math.abs(line.start - start) <= ALIGN_TOLERANCE)
    .map(({ edge, at }) => ({ axis, edge, at }));

/** Все линии листа, на которых блок стоит сейчас. */
export const findGuides = ({ x, y, width, height }: IBlockRect): IGuide[] => [
  ...alignAxis("x", x, width, MARGIN_X),
  ...alignAxis("y", y, height, MARGIN_Y),
];

/** Расстояния до ближайших блоков, стоящих прямо над и под выбранным. */
export const findGaps = (rects: TBlockRects, blockId: string): IGap[] => {
  const target = rects[blockId];
  if (!target) return [];
  const bottom = target.y + target.height;
  const nearest: Partial<Record<IGap["side"], { space: number; x: number }>> = {};
  for (const [id, other] of Object.entries(rects)) {
    const left = Math.max(target.x, other.x);
    const right = Math.min(target.x + target.width, other.x + other.width);
    if (id === blockId || other.y >= 100 || right - left <= GAP_TOLERANCE) continue;
    const spaces = {
      above: target.y - (other.y + other.height),
      below: other.y - bottom,
    };
    for (const side of ["above", "below"] as const) {
      const space = spaces[side];
      const current = nearest[side];
      if (space < -GAP_TOLERANCE || (current && current.space <= space)) continue;
      nearest[side] = { space, x: (left + right) / 2 };
    }
  }
  return (["above", "below"] as const).flatMap((side) => {
    const found = nearest[side];
    if (!found) return [];
    const millimeters = (Math.max(0, found.space) / 100) * SHEET_HEIGHT_MM;
    return [{ side, x: found.x, y: side === "above" ? target.y : bottom, millimeters }];
  });
};

export const hasOverflow = (rects: TBlockRects) =>
  Object.values(rects).some(({ y, height }) => y + height > 100 + OVERFLOW_TOLERANCE);

/** Изображение в последовательности уже своей рамки: берём место самой картинки. */
const fitImage = (block: TBlock, x: number, width: number) => {
  if (block.type !== "image" || block.placement) return { x, width };
  const imageWidth = (width * block.width) / 100;
  const free = width - imageWidth;
  const shift = { left: 0, center: free / 2, right: free }[block.align];
  return { x: x + shift, width: imageWidth };
};

const measureRect = (frame: HTMLElement, sheet: HTMLElement, block: TBlock): IBlockRect | null => {
  const sheetRect = sheet.getBoundingClientRect();
  if (sheetRect.width === 0 || sheetRect.height === 0) return null;
  const rect = frame.getBoundingClientRect();
  const measured = {
    ...fitImage(
      block,
      ((rect.left - sheetRect.left) / sheetRect.width) * 100,
      (rect.width / sheetRect.width) * 100,
    ),
    y: ((rect.top - sheetRect.top) / sheetRect.height) * 100,
  };
  return { ...(block.placement ?? measured), height: (rect.height / sheetRect.height) * 100 };
};

/** Где блок стоит на листе сейчас — и в последовательности, и свободно. */
export const measureBlock = (frame: HTMLElement | null, block: TBlock): IBlockMetrics | null => {
  const sheet = frame?.closest<HTMLElement>("[data-sheet]");
  const rect = frame && sheet ? measureRect(frame, sheet, block) : null;
  if (!sheet || !rect) return null;
  const { height, ...placement } = rect;
  return { sheet, placement: clampPlacement(placement, height), height };
};

/** Раскладка всех блоков листа как есть, включая вышедшие за его край. */
export const measureBlocks = (blocks: TBlock[]): TBlockRects => {
  const rects: TBlockRects = {};
  for (const block of blocks) {
    const frame = document.getElementById(getFrameId(block.id));
    const sheet = frame?.closest<HTMLElement>("[data-sheet]");
    const rect = frame && sheet ? measureRect(frame, sheet, block) : null;
    if (rect) rects[block.id] = rect;
  }
  return rects;
};
