import { restoreSelection, saveSelection, type ISavedSelection } from "./selection";
import { serializeEditor } from "./serialize";

const HISTORY_LIMIT = 100;

interface ISnapshot {
  html: string;
  nodes: Node[];
  selection: ISavedSelection | null;
}

/**
 * Своя отмена: встроенная знает только о правках самого браузера и рвётся на
 * чек-листах и вложениях. Хранит копии узлов, поэтому картинки не мигают, а
 * каретка возвращается на место.
 */
export class EditorHistory {
  private readonly root: HTMLElement;
  private snapshots: ISnapshot[] = [];
  private index = -1;

  constructor(root: HTMLElement) {
    this.root = root;
  }

  get canUndo() {
    return this.index > 0;
  }

  get canRedo() {
    return this.index < this.snapshots.length - 1;
  }

  /** Запоминает текущее состояние. `false`, если с прошлого раза ничего не изменилось. */
  commit(): boolean {
    const html = serializeEditor(this.root);
    const current = this.snapshots[this.index];
    const selection = saveSelection(this.root);
    if (current?.html === html) {
      current.selection = selection ?? current.selection;
      return false;
    }
    const nodes = [...this.root.childNodes].map((node) => node.cloneNode(true));
    this.snapshots = [...this.snapshots.slice(0, this.index + 1), { html, nodes, selection }].slice(
      -HISTORY_LIMIT,
    );
    this.index = this.snapshots.length - 1;
    return true;
  }

  /** Шаг назад (-1) или вперёд (1). Возвращает `false`, когда идти некуда. */
  move(step: -1 | 1): boolean {
    this.commit();
    const snapshot = this.snapshots[this.index + step];
    if (!snapshot) return false;
    this.index += step;
    this.root.replaceChildren(...snapshot.nodes.map((node) => node.cloneNode(true)));
    restoreSelection(this.root, snapshot.selection);
    return true;
  }
}
