import { textToHtml } from "../lib/text";
import { ATTACHMENT_SELECTOR, CHECKBOX_GUTTER_PX } from "./model";
import { getListKind } from "./blocks";
import { openLinkForm } from "./links";
import type { NoteEditor } from "./NoteEditor";
import { cleanPaste } from "./paste";
import { getBlock, getRange, selectRange } from "./selection";
import { getShortcutLetter } from "./shortcuts";
import { handleBackspace, handleEnter, insertBreak, uncheckNewItem } from "./typing";

const getElement = (target: EventTarget | null): HTMLElement | null =>
  target instanceof HTMLElement ? target : null;

/** Пункт чек-листа, если нажали на поле с его флажком. */
const getCheckedItem = (event: MouseEvent): HTMLElement | null => {
  const item = getElement(event.target)?.closest("li") ?? null;
  if (!item || getListKind(item) !== "check") return null;
  return event.clientX - item.getBoundingClientRect().left < CHECKBOX_GUTTER_PX ? item : null;
};

const openAttachment = (editor: NoteEditor, element: HTMLElement, shouldFocus: boolean) =>
  editor.options.onPopover({
    kind: "attachment",
    element,
    id: element.dataset.attachmentId ?? "",
    name: element.dataset.name ?? "",
    rect: element.getBoundingClientRect(),
    shouldFocus,
  });

const insertClean = (editor: NoteEditor, html: string) => {
  const clean = cleanPaste(html);
  if (!clean.html) return;
  editor.insertHtml(clean.html);
  const jobs = [
    ...clean.images.map(({ id, file }) => editor.options.onImage(id, file)),
    ...clean.copies.map(({ sourceId, id }) => editor.options.onCopyAttachment(sourceId, id)),
  ];
  if (jobs.length === 0) return;
  void Promise.allSettled(jobs).then(() => {
    if (!editor.isDestroyed) editor.refreshAttachments();
  });
};

const insertData = (editor: NoteEditor, data: DataTransfer) => {
  const files = [...data.files];
  const html = data.getData("text/html");
  const text = data.getData("text/plain");
  // Word и Excel кладут рядом с текстом его снимок: файл берём, только если текста нет.
  if (files.length > 0 && !text.trim()) {
    editor.options.onFiles(files);
  } else if (html) {
    insertClean(editor, html);
  } else if (/\r|\n/.test(text.trim())) {
    editor.insertHtml(textToHtml(text));
  } else if (text) {
    editor.insertText(text);
  }
};

const getDropRange = (event: DragEvent): Range | null => {
  if (typeof document.caretPositionFromPoint === "function") {
    const position = document.caretPositionFromPoint(event.clientX, event.clientY);
    if (!position) return null;
    const range = document.createRange();
    range.setStart(position.offsetNode, position.offset);
    return range;
  }
  return document.caretRangeFromPoint(event.clientX, event.clientY);
};

/** Подписывает редактор на события его блока. Возвращает отписку. */
export const bindEditorEvents = (editor: NoteEditor): (() => void) => {
  const { root, options } = editor;
  const controller = new AbortController();
  const { signal } = controller;
  let isComposing = false;
  let isOwnDrag = false;

  document.addEventListener("selectionchange", () => editor.handleSelectionChange(), { signal });

  root.addEventListener(
    "beforeinput",
    (event) => {
      const { inputType } = event;
      if (inputType === "historyUndo" || inputType === "historyRedo") {
        event.preventDefault();
        editor.move(inputType === "historyUndo" ? -1 : 1);
        return;
      }
      const range = getRange(root);
      if (!range || !event.cancelable || isComposing) return;
      if (inputType === "insertLineBreak" || inputType === "insertParagraph") {
        // Каждая строка — свой шаг отмены.
        editor.commitTyping();
        const block = getBlock(root, range.startContainer);
        const isHandled =
          inputType === "insertParagraph" && handleEnter(root, range);
        if (isHandled) event.preventDefault();
        else if (inputType === "insertLineBreak" && block?.contains(range.endContainer)) {
          event.preventDefault();
          insertBreak(block, range);
        } else return;
        editor.handleInput();
        return;
      }
      if (inputType === "deleteContentBackward" && handleBackspace(root, range)) {
        event.preventDefault();
        editor.handleInput();
      }
    },
    { signal },
  );

  root.addEventListener(
    "input",
    (event) => {
      options.onPopover(null);
      // Пока слово набирают через IME, трогать разметку нельзя.
      if (isComposing) {
        options.onChange();
        return;
      }
      const range = getRange(root);
      if (event instanceof InputEvent && event.inputType === "insertParagraph" && range) {
        uncheckNewItem(root, range);
      }
      editor.handleInput();
    },
    { signal },
  );
  root.addEventListener("compositionstart", () => (isComposing = true), { signal });
  root.addEventListener(
    "compositionend",
    () => {
      isComposing = false;
      editor.handleInput();
    },
    { signal },
  );

  root.addEventListener(
    "keydown",
    (event) => {
      const attachment = getElement(event.target)?.closest<HTMLElement>(ATTACHMENT_SELECTOR);
      if (attachment && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        openAttachment(editor, attachment, true);
        return;
      }
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        if (editor.toggleCheckAtCaret()) event.preventDefault();
        return;
      }
      const letter = getShortcutLetter(event);
      const commands: Record<string, () => void> = {
        b: () => editor.toggleInline("bold"),
        i: () => editor.toggleInline("italic"),
        u: () => editor.toggleInline("underline"),
        k: () => openLinkForm(editor),
        y: () => editor.move(1),
        z: () => editor.move(event.shiftKey ? 1 : -1),
      };
      const command = commands[letter];
      if (!command) return;
      event.preventDefault();
      command();
    },
    { signal },
  );

  root.addEventListener(
    "mousedown",
    (event) => {
      if (getCheckedItem(event)) event.preventDefault();
    },
    { signal },
  );
  root.addEventListener(
    "click",
    (event) => {
      const item = getCheckedItem(event);
      if (item) {
        editor.toggleCheck(item);
        return;
      }
      const target = getElement(event.target);
      const attachment = target?.closest<HTMLElement>(ATTACHMENT_SELECTOR);
      if (attachment) {
        openAttachment(editor, attachment, false);
        return;
      }
      const link = target?.closest("a");
      if (!link) {
        options.onPopover(null);
        return;
      }
      event.preventDefault();
      options.onPopover({
        kind: "link",
        element: link,
        url: link.getAttribute("href") ?? "",
        isTextNeeded: false,
        rect: link.getBoundingClientRect(),
        shouldFocus: false,
      });
    },
    { signal },
  );

  root.addEventListener(
    "paste",
    (event) => {
      if (!event.clipboardData) return;
      event.preventDefault();
      insertData(editor, event.clipboardData);
    },
    { signal },
  );

  root.addEventListener("dragstart", () => (isOwnDrag = true), { signal });
  root.addEventListener("dragend", () => (isOwnDrag = false), { signal });
  root.addEventListener(
    "dragover",
    (event) => {
      if (event.dataTransfer?.types.includes("Files")) event.preventDefault();
    },
    { signal },
  );
  root.addEventListener(
    "drop",
    (event) => {
      // Перенос внутри текста браузер делает сам: он же убирает исходный фрагмент.
      if (isOwnDrag || !event.dataTransfer) return;
      event.preventDefault();
      const range = getDropRange(event);
      if (range && root.contains(range.startContainer)) selectRange(range);
      editor.handleSelectionChange();
      insertData(editor, event.dataTransfer);
    },
    { signal },
  );

  return () => controller.abort();
};
