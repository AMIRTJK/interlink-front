import { INLINE_IMAGE_TYPES, type IAttachment, type TAttachmentInfo } from "../model";
import { TEXTS } from "../texts";
import { ATTACHMENT_SELECTOR } from "./model";

const KB = 1024;

const formatSize = (bytes: number): string => {
  if (bytes < KB) return `${bytes} Б`;
  if (bytes < KB * KB) return `${Math.round(bytes / KB)} КБ`;
  return `${(bytes / KB / KB).toFixed(1).replace(".", ",")} МБ`;
};

export const isInlineImage = (mime: string): boolean => INLINE_IMAGE_TYPES.includes(mime);

export const createAttachmentElement = ({ id, name, mime, size }: TAttachmentInfo): HTMLElement => {
  const element = document.createElement(isInlineImage(mime) ? "img" : "span");
  element.dataset.attachmentId = id;
  element.dataset.name = name;
  element.dataset.size = formatSize(size);
  if (element.nodeName === "SPAN") element.textContent = name;
  return element;
};

type TLoad = (id: string) => Promise<IAttachment | undefined>;

/** Оживляет вложения открытой страницы и освобождает память картинок при закрытии. */
export class AttachmentBinder {
  private readonly load: TLoad;
  private readonly urls = new Map<string, Promise<string | null>>();
  private isDestroyed = false;

  constructor(load: TLoad) {
    this.load = load;
  }

  hydrate(root: HTMLElement) {
    root.querySelectorAll<HTMLElement>(ATTACHMENT_SELECTOR).forEach((element) => {
      const name = element.dataset.name ?? "";
      element.contentEditable = "false";
      element.tabIndex = 0;
      element.setAttribute("role", "button");
      if (element instanceof HTMLImageElement) {
        element.alt = `Изображение: ${name}`;
        if (!element.getAttribute("src")) void this.showImage(element);
      } else {
        element.setAttribute("aria-label", `Файл: ${name}, ${element.dataset.size ?? ""}`);
      }
    });
  }

  private getUrl(id: string): Promise<string | null> {
    const known = this.urls.get(id);
    if (known) return known;
    const url = this.load(id).then(
      (attachment) =>
        attachment && !this.isDestroyed ? URL.createObjectURL(attachment.blob) : null,
      () => null,
    );
    this.urls.set(id, url);
    return url;
  }

  private async showImage(image: HTMLImageElement) {
    const id = image.dataset.attachmentId ?? "";
    const url = await this.getUrl(id);
    if (this.isDestroyed) return;
    if (url) {
      image.src = url;
      delete image.dataset.missing;
      return;
    }
    // Вставленный файл ещё может докопироваться: следующий показ проверит снова.
    this.urls.delete(id);
    image.dataset.missing = "true";
    image.alt = `${TEXTS.fileMissing}: ${image.dataset.name ?? ""}`;
  }

  destroy() {
    this.isDestroyed = true;
    this.urls.forEach((pending) => {
      void pending.then((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    });
    this.urls.clear();
  }
}
