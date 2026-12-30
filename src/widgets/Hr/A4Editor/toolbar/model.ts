import type { TA4Commands } from "../lib/useA4Commands";
import type { ISelectionFormat } from "../lib/useSelectionFormat";

export interface IToolbarProps {
  commands: TA4Commands;
  format: ISelectionFormat;
  /** Начертания и списки под курсором — от ядра редактора. */
  active: Record<string, boolean>;
  /** Размер под курсором в пикселях; пусто — разные. */
  fontSize: string;
  canUndo: boolean;
  canRedo: boolean;
}
