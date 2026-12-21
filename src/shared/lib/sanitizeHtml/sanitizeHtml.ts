import DOMPurify from "dompurify";

// Разрешаем только безопасные схемы: javascript:, vbscript: и data: в ссылках
// отсекаются. data:image допустим только для src у картинок (см. хук ниже).
const SAFE_URI = /^(?:(?:https?|mailto|tel|blob):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i;
const SAFE_IMG_SRC = /^(?:https?:|blob:|data:image\/(?:png|jpe?g|gif|webp|bmp|svg\+xml);|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i;

const FORBID_TAGS = ["script", "iframe", "object", "embed", "form", "input", "style", "link", "meta", "base", "textarea", "select", "button"];
const FORBID_ATTR = ["srcset", "formaction"];

// Хуки вешаем на отдельный экземпляр, чтобы не влиять на другие места,
// где DOMPurify может быть подключён напрямую.
const purifier = DOMPurify(window);

purifier.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A" && node.getAttribute("target") === "_blank") {
    // Без noopener открытая страница получает доступ к window.opener.
    node.setAttribute("rel", "noopener noreferrer");
  }
  if (node.tagName === "IMG") {
    const src = node.getAttribute("src");
    if (src && !SAFE_IMG_SRC.test(src)) node.removeAttribute("src");
  }
});

/** Очищает HTML с сервера или из пользовательского файла перед вставкой в DOM. */
export const sanitizeHtml = (html: string): string => {
  if (!html) return "";
  return purifier.sanitize(html, {
    FORBID_TAGS,
    FORBID_ATTR,
    ALLOWED_URI_REGEXP: SAFE_URI,
    ALLOW_DATA_ATTR: true,
    ADD_ATTR: ["target", "colspan", "rowspan", "align", "width", "height"],
  });
};
