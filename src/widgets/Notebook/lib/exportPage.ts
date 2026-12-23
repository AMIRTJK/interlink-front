import type { LocalRepository } from "../storage/localRepository";
import type { INoteDraft } from "../model";
import { ATTACHMENT_SELECTOR } from "../editor/model";
import { UNTITLED } from "./content";
import { downloadBlob } from "./files";
import { escapeHtml } from "./text";

const PAGE_STYLE =
  "body{max-width:46rem;margin:3rem auto;padding:0 1rem;font:16px/1.65 system-ui,sans-serif;white-space:pre-wrap}" +
  "blockquote{margin:0 0 .5em;padding:12px 16px;border-radius:14px;background:#eef2f7}img{max-width:100%}" +
  "ul[data-checklist]{padding:0;list-style:none}li[data-checked]::before{content:'☐ '}li[data-checked=true]::before{content:'☑ '}";

const toDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

/** Страница одним файлом: оформление и картинки есть только в этом браузере. */
export const exportPage = async (repository: LocalRepository, { title, html }: INoteDraft) => {
  const name = title.trim() || UNTITLED;
  const { body } = new DOMParser().parseFromString(html, "text/html");
  for (const element of body.querySelectorAll<HTMLElement>(ATTACHMENT_SELECTOR)) {
    if (!(element instanceof HTMLElement) || element.nodeName !== "IMG") continue;
    const image = await repository.getAttachment(element.dataset.attachmentId ?? "");
    if (image) element.setAttribute("src", await toDataUrl(image.blob));
  }
  const page = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>${escapeHtml(name)}</title><style>${PAGE_STYLE}</style></head><body><h1>${escapeHtml(name)}</h1>${body.innerHTML}</body></html>`;
  downloadBlob(new Blob([page], { type: "text/html" }), `${name.replace(/[\\/:*?"<>|]/g, "_")}.html`);
};
