import type { TBlockAlign, TLineVariant, TTextColor, TTextSize } from "../model";

export const ALIGN_LABELS: Record<TBlockAlign, string> = {
  left: "По левому краю",
  center: "По центру",
  right: "По правому краю",
};

export const SIZE_LABELS: Record<TTextSize, string> = { s: "S", m: "M", l: "L", xl: "XL" };

export const COLOR_LABELS: Record<TTextColor, string> = {
  normal: "Обычный",
  muted: "Серый",
  theme: "Тема",
};

export const LINE_LABELS: Record<TLineVariant, string> = {
  thin: "Тонкая",
  gradient: "Градиент",
  accent: "Акцент",
};
