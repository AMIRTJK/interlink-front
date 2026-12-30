import type { TPaperThemeId } from "./model";

interface IPaperTheme {
  label: string;
  from: string;
  to: string;
}

/** Цвета печатного бланка: от светлой и тёмной темы портала не зависят. */
export const PAPER_THEMES: Record<TPaperThemeId, IPaperTheme> = {
  portal: { label: "Цвет темы портала", from: "var(--th-accent-600)", to: "var(--th-accent-400)" },
  violet: { label: "Фиолетовый", from: "#6d28d9", to: "#8b5cf6" },
  teal: { label: "Бирюзовый", from: "#0f766e", to: "#22a5c9" },
  amber: { label: "Янтарный", from: "#b45309", to: "#f59e0b" },
  graphite: { label: "Графитовый", from: "#334155", to: "#64748b" },
};

export const paperGradient = (id: TPaperThemeId) =>
  `linear-gradient(90deg, ${PAPER_THEMES[id].from}, ${PAPER_THEMES[id].to})`;
