import { ATTACHMENT_SELECTOR } from "./model";

const STORED_ATTRIBUTES = new Set(["data-attachment-id", "data-name", "data-size"]);

/**
 * Разметка для хранения. Адреса blob: живут до закрытия страницы, а роли и
 * подписи вложений ставит сам редактор, поэтому наружу уходит только их описание.
 */
export const serializeEditor = (root: HTMLElement): string => {
  const copy = root.cloneNode(true) as HTMLElement;
  copy.querySelectorAll<HTMLElement>(ATTACHMENT_SELECTOR).forEach((element) => {
    for (const { name } of [...element.attributes]) {
      if (!STORED_ATTRIBUTES.has(name)) element.removeAttribute(name);
    }
    if (element.nodeName !== "IMG") element.textContent = element.dataset.name ?? "";
  });
  return copy.innerHTML;
};
