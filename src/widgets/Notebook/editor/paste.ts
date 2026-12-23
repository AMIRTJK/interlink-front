import { sanitizeHtml } from "@shared/lib";
import { INLINE_IMAGE_TYPES } from "../model";
import { normalizeLink } from "../lib/links";
import { createId } from "../lib/createId";

const INLINE_MARKS: Record<string, string> = {
  B: "b",
  STRONG: "b",
  I: "i",
  EM: "i",
  U: "u",
  S: "s",
  STRIKE: "s",
  DEL: "s",
};
const BLOCKS: Record<string, string> = {
  H1: "h1",
  H2: "h2",
  H3: "h3",
  H4: "h3",
  H5: "h3",
  H6: "h3",
  BLOCKQUOTE: "blockquote",
};
const PARAGRAPHS = new Set([
  "P", "DIV", "SECTION", "ARTICLE", "HEADER", "FOOTER", "MAIN", "ASIDE", "PRE", "TR", "DT", "DD",
  "FIGURE", "FIGCAPTION", "ADDRESS", "TABLE", "CAPTION",
]);
const BOLD_WEIGHT = 600;
const CELL_SEPARATOR = " | ";

export interface IPastedImage {
  id: string;
  file: File;
}

export interface ICopiedAttachment {
  sourceId: string;
  id: string;
}

export interface ICleanPaste {
  html: string;
  images: IPastedImage[];
  /** Вложения из другой страницы блокнота: файлы нужно скопировать к этой. */
  copies: ICopiedAttachment[];
}

const dataUrlToFile = (url: string): File | null => {
  const match = /^data:([^;,]+);base64,(.+)$/s.exec(url);
  const [, mime, content] = match ?? [];
  if (!mime || !content || !INLINE_IMAGE_TYPES.includes(mime)) return null;
  try {
    // fetch(data:) запрещает CSP сборки, поэтому разбираем строку сами.
    const bytes = Uint8Array.from(atob(content), (char) => char.charCodeAt(0));
    return new File([bytes], `Изображение.${mime.split("/")[1] ?? "png"}`, { type: mime });
  } catch {
    return null;
  }
};

const getStyleMarks = ({ style }: HTMLElement): string[] => {
  const decoration = `${style.textDecoration} ${style.textDecorationLine}`;
  return [
    style.fontWeight === "bold" || Number(style.fontWeight) >= BOLD_WEIGHT ? "b" : "",
    style.fontStyle === "italic" ? "i" : "",
    decoration.includes("underline") ? "u" : "",
    decoration.includes("line-through") ? "s" : "",
  ].filter(Boolean);
};

/** Пересобирает чужую разметку из тех блоков и начертаний, которые знает редактор. */
class PasteBuilder {
  readonly output = document.createElement("div");
  readonly images: IPastedImage[] = [];
  readonly copies: ICopiedAttachment[] = [];
  private block: HTMLElement | null = null;
  private list: { source: Element; element: HTMLElement } | null = null;

  private open(tag: string): HTMLElement {
    this.block = document.createElement(tag);
    this.output.append(this.block);
    return this.block;
  }

  private close() {
    if (this.block && !this.block.hasChildNodes()) this.block.remove();
    this.block = null;
  }

  private append(node: Node, marks: readonly string[], href: string | null) {
    let content = node;
    for (const mark of marks) {
      const wrapper = document.createElement(mark);
      wrapper.append(content);
      content = wrapper;
    }
    if (href) {
      const link = document.createElement("a");
      link.setAttribute("href", href);
      link.append(content);
      content = link;
    }
    (this.block ?? this.open("p")).append(content);
  }

  private openItem(item: HTMLElement) {
    this.close();
    const source = item.closest("ul, ol");
    if (!source) {
      this.open("p");
      return;
    }
    const isChecklist = source.getAttribute("data-checklist") === "true";
    if (this.list?.source !== source || this.output.lastElementChild !== this.list.element) {
      const element = document.createElement(source.nodeName === "OL" ? "ol" : "ul");
      if (isChecklist) element.dataset.checklist = "true";
      this.output.append(element);
      this.list = { source, element };
    }
    const target = document.createElement("li");
    if (isChecklist) target.dataset.checked = String(item.dataset.checked === "true");
    this.list.element.append(target);
    this.block = target;
  }

  private addAttachment(element: HTMLElement, sourceId: string) {
    const id = createId();
    const copy = document.createElement(element.nodeName === "IMG" ? "img" : "span");
    copy.dataset.attachmentId = id;
    copy.dataset.name = element.dataset.name ?? "";
    copy.dataset.size = element.dataset.size ?? "";
    if (copy.nodeName === "SPAN") copy.textContent = element.dataset.name ?? "";
    this.copies.push({ sourceId, id });
    this.append(copy, [], null);
  }

  private addImage(element: HTMLElement) {
    // Картинки по чужим адресам не берём: без сети и доступа они превратились бы в дыры.
    const file = dataUrlToFile(element.getAttribute("src") ?? "");
    if (!file) return;
    const image = document.createElement("img");
    const id = createId();
    image.dataset.attachmentId = id;
    image.dataset.name = file.name;
    this.images.push({ id, file });
    this.append(image, [], null);
  }

  visit(node: Node, marks: readonly string[] = [], href: string | null = null, isPre = false): void {
    if (node instanceof Text) {
      const text = isPre ? node.data : node.data.replace(/[^\S\u00a0]+/g, " ");
      if (text.trim() || (this.block?.hasChildNodes() && text)) {
        this.append(document.createTextNode(text), marks, href);
      }
      return;
    }
    if (!(node instanceof HTMLElement)) return;

    const { nodeName: tag } = node;
    const attachmentId = node.dataset.attachmentId;
    if (attachmentId) return this.addAttachment(node, attachmentId);
    if (tag === "IMG") return this.addImage(node);
    if (tag === "BR") {
      if (this.block) this.block.append(document.createElement("br"));
      return;
    }

    const blockTag = BLOCKS[tag] ?? (PARAGRAPHS.has(tag) ? "p" : null);
    const isItem = tag === "LI";
    // Абзац внутри пункта или выноски остаётся их строкой.
    const isInsideOwner = this.block?.matches("li, blockquote") ?? false;
    const isOwnBlock = blockTag !== null && !isInsideOwner;
    if (isItem) this.openItem(node);
    else if (isOwnBlock) {
      this.close();
      this.open(blockTag);
    } else if (blockTag !== null && this.block?.hasChildNodes()) {
      this.block.append(document.createElement("br"));
    }
    if ((tag === "TD" || tag === "TH") && this.block?.hasChildNodes()) {
      this.block.append(CELL_SEPARATOR);
    }

    const mark = INLINE_MARKS[tag];
    // Google Документы оборачивают всё в <b style="font-weight: normal">.
    const isRealMark = mark !== undefined && !(mark === "b" && /normal|400/.test(node.style.fontWeight));
    const isHeading = blockTag?.startsWith("h");
    const nextMarks = new Set([...marks, ...(isRealMark ? [mark] : []), ...getStyleMarks(node)]);
    if (isHeading) nextMarks.delete("b");
    const nextHref = tag === "A" ? normalizeLink(node.getAttribute("href") ?? "") : href;
    node.childNodes.forEach((child) =>
      this.visit(child, [...nextMarks], nextHref, isPre || tag === "PRE"),
    );
    if (isItem || isOwnBlock) this.close();
  }

  finish() {
    this.close();
    this.output.querySelectorAll("ul:empty, ol:empty").forEach((list) => list.remove());
  }
}

export const cleanPaste = (html: string): ICleanPaste => {
  const source = new DOMParser().parseFromString(sanitizeHtml(html), "text/html");
  const builder = new PasteBuilder();
  source.body.childNodes.forEach((node) => builder.visit(node));
  builder.finish();

  const { output, images, copies } = builder;
  const only = output.childElementCount === 1 ? output.firstElementChild : null;
  // Один абзац вставляется внутрь строки, а не отдельным блоком.
  const content = only?.nodeName === "P" ? only : output;
  return { html: content.innerHTML, images, copies };
};
