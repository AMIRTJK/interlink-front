import { MAX_SCALE, MIN_SCALE, PAGE_WIDTH } from "../model";

/** Поля `A4Preview` слева и справа от листа вместе: его класс `*:px-3!`. */
const PREVIEW_GUTTER = 24;

/** Масштаб, при котором лист просмотра занимает всю ширину прокрутки. */
export const getPreviewFitScale = (width: number) =>
  Math.min(MAX_SCALE, Math.max(MIN_SCALE, (width - PREVIEW_GUTTER) / PAGE_WIDTH));
