import type { IAttachment, TAttachmentInfo } from "../model";
import { AttachmentBinder, createAttachmentElement } from "./attachments";
import { createEmptyParagraph, getListKind, setBlockType, toggleChecked, toggleList } from "./blocks";
import { bindEditorEvents } from "./editorEvents";
import { isHeading, isSameFormat, readFormat } from "./formatState";
import { EditorHistory } from "./history";
import {
  EMPTY_FORMAT,
  type IFormatState,
  type TBlockType,
  type TInlineFormat,
  type TListKind,
  type TPopoverTarget,
} from "./model";
import { normalizeEditor } from "./normalize";
import {
  getBlock,
  getRange,
  getSelectedBlocks,
  isEmptyBlock,
  keepSelection,
  placeCaret,
  restoreSelection,
  saveSelection,
  type ISavedSelection,
  type TReplacements,
} from "./selection";
import { serializeEditor } from "./serialize";

const TYPING_PAUSE_MS = 400;

export interface INoteEditorOptions {
  root: HTMLElement;
  /** Уже очищенная разметка страницы. */
  html: string;
  loadAttachment: (id: string) => Promise<IAttachment | undefined>;
  onChange: () => void;
  onFormat: (format: IFormatState) => void;
  onPopover: (target: TPopoverTarget | null) => void;
  onFiles: (files: File[]) => void;
  /** Копирует файл вложения, вставленного из другой страницы. */
  onCopyAttachment: (sourceId: string, id: string) => Promise<void>;
  onImage: (id: string, file: File) => Promise<void>;
  onToggleCheck: (isChecked: boolean) => void;
}

/**
 * Редактор поверх contentEditable. React отдаёт ему пустой блок и больше его не
 * касается: разметка меняется только здесь, поэтому каретка не сбивается.
 */
export class NoteEditor {
  readonly root: HTMLElement;
  readonly options: INoteEditorOptions;
  isDestroyed = false;
  private readonly history: EditorHistory;
  private readonly binder: AttachmentBinder;
  private readonly unbind: () => void;
  private selection: ISavedSelection | null = null;
  private format: IFormatState = EMPTY_FORMAT;
  private typingTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(options: INoteEditorOptions) {
    this.options = options;
    this.root = options.root;
    this.root.innerHTML = options.html;
    document.execCommand("defaultParagraphSeparator", false, "p");
    document.execCommand("styleWithCSS", false, "false");
    normalizeEditor(this.root);
    this.binder = new AttachmentBinder(options.loadAttachment);
    this.binder.hydrate(this.root);
    this.updateEmpty();
    this.history = new EditorHistory(this.root);
    this.history.commit();
    this.unbind = bindEditorEvents(this);
  }

  destroy() {
    this.isDestroyed = true;
    if (this.typingTimer) clearTimeout(this.typingTimer);
    this.unbind();
    this.binder.destroy();
  }

  getHtml(): string {
    return serializeEditor(this.root);
  }

  /** Каретку помним сами: щелчок по панели или поле ссылки уводят фокус из текста. */
  handleSelectionChange() {
    const selection = saveSelection(this.root);
    if (!selection) return;
    this.selection = selection;
    this.updateFormat();
  }

  focus() {
    const isInside = getRange(this.root) !== null;
    this.root.focus({ preventScroll: true });
    if (!isInside || !getRange(this.root)) restoreSelection(this.root, this.selection);
  }

  focusStart() {
    this.root.focus();
    const block = getBlock(this.root, this.root.querySelector("p, h1, h2, h3, li, blockquote"));
    if (block) placeCaret(block, 0);
  }

  /** После набора: правка уже в DOM, в историю она попадёт в паузе. */
  handleInput() {
    this.refresh();
    this.options.onChange();
    if (this.typingTimer) clearTimeout(this.typingTimer);
    this.typingTimer = setTimeout(() => this.commitTyping(), TYPING_PAUSE_MS);
  }

  commitTyping() {
    if (this.typingTimer) clearTimeout(this.typingTimer);
    this.typingTimer = null;
    this.history.commit();
    this.updateFormat();
  }

  private refresh() {
    normalizeEditor(this.root);
    this.binder.hydrate(this.root);
    this.updateEmpty();
    this.updateFormat();
  }

  /** Команда могла ничего не поменять, и тогда страницу незачем записывать. */
  private finishCommand() {
    this.refresh();
    if (this.typingTimer) clearTimeout(this.typingTimer);
    this.typingTimer = null;
    if (this.history.commit()) this.options.onChange();
    this.updateFormat();
  }

  private updateEmpty() {
    const only = this.root.childElementCount === 1 ? this.root.firstElementChild : null;
    const isEmpty = only instanceof HTMLElement && only.nodeName === "P" && isEmptyBlock(only);
    this.root.dataset.empty = String(isEmpty);
  }

  private updateFormat() {
    const next: IFormatState = {
      ...(readFormat(this.root) ?? this.format),
      canUndo: this.history.canUndo || this.typingTimer !== null,
      canRedo: this.history.canRedo && this.typingTimer === null,
    };
    if (isSameFormat(this.format, next)) return;
    this.format = next;
    this.options.onFormat(next);
  }

  /** Команда целиком: отдельный шаг отмены, каретка на месте, правка сохранена. */
  run(operation: (range: Range) => void) {
    this.focus();
    this.commitTyping();
    const range = getRange(this.root);
    if (!range) return;
    this.options.onPopover(null);
    operation(range);
    this.finishCommand();
  }

  private changeBlocks(change: (blocks: HTMLElement[], replaced: TReplacements) => void) {
    this.run((range) => {
      const blocks = getSelectedBlocks(this.root, range);
      keepSelection(this.root, (replaced) => change(blocks, replaced));
    });
  }

  toggleInline(format: TInlineFormat) {
    this.run((range) => {
      const isInHeading = isHeading(getBlock(this.root, range.startContainer));
      if (format === "bold" && isInHeading) return;
      document.execCommand(format);
    });
  }

  setBlock(type: TBlockType) {
    this.changeBlocks((blocks, replaced) => setBlockType(blocks, type, replaced));
  }

  toggleList(kind: TListKind) {
    this.changeBlocks((blocks, replaced) => toggleList(blocks, kind, replaced));
  }

  /** Отмечает пункт под кареткой. `false` — каретка не в чек-листе. */
  toggleCheckAtCaret(): boolean {
    const item = getBlock(this.root, getRange(this.root)?.startContainer ?? null);
    if (!item || getListKind(item) !== "check") return false;
    this.toggleCheck(item);
    return true;
  }

  toggleCheck(item: HTMLElement) {
    this.commitTyping();
    this.options.onToggleCheck(toggleChecked(item));
    this.finishCommand();
  }

  move(step: -1 | 1) {
    if (this.typingTimer) clearTimeout(this.typingTimer);
    this.typingTimer = null;
    this.root.focus({ preventScroll: true });
    if (this.history.move(step)) {
      this.refresh();
      this.options.onChange();
    }
    this.options.onPopover(null);
    this.updateFormat();
  }

  insertHtml(html: string) {
    this.run(() => {
      document.execCommand("insertHTML", false, html);
    });
  }

  insertText(text: string) {
    this.run(() => {
      document.execCommand("insertText", false, text);
    });
  }

  /** Вложение встаёт отдельным абзацем, под ним всегда есть куда писать дальше. */
  insertAttachment(info: TAttachmentInfo) {
    this.run((range) => {
      const holder = document.createElement("p");
      holder.append(createAttachmentElement(info));
      const block = getBlock(this.root, range.endContainer);
      const anchor = block?.nodeName === "LI" ? block.parentElement : block;
      if (!anchor) this.root.append(holder);
      else if (anchor.nodeName === "P" && isEmptyBlock(anchor)) anchor.replaceWith(holder);
      else anchor.after(holder);
      if (!holder.nextElementSibling) holder.after(createEmptyParagraph());
      if (holder.nextElementSibling) placeCaret(holder.nextElementSibling, 0);
    });
  }

  removeAttachment(element: HTMLElement) {
    this.run(() => {
      const block = getBlock(this.root, element);
      element.remove();
      if (!block) return;
      if (!block.hasChildNodes()) block.append(document.createElement("br"));
      placeCaret(block, 0);
    });
  }

  refreshAttachments() {
    this.binder.hydrate(this.root);
  }
}
