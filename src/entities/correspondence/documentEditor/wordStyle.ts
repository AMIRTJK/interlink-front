// Холст редактора — А4 при 96 DPI (794px ширина). Word измеряет в пунктах,
// поэтому переводим pt → px (1pt = 1/72in, 1px = 1/96in), чтобы размеры
// шрифтов и отступов физически совпадали с тем, что было в документе Word.
const PT_TO_PX = 96 / 72;

// Только эти свойства влияют на «внешний вид текста» и имеют смысл при переносе
// из Word. Всё, что управляет шириной/позиционированием контейнера (width,
// position, float, white-space:nowrap и т.п.), намеренно отбрасываем — иначе
// контент выходит за границы листа или ломает постраничную разбивку.
const KEEP_STYLE_PROPS = new Set([
  "font-weight",
  "font-style",
  "font-size",
  "font-family",
  "text-decoration",
  "text-decoration-line",
  "text-align",
  "text-indent",
  "vertical-align",
  "color",
  "background-color",
  "margin-top",
  "margin-bottom",
  "margin-left",
  "padding-left",
  "list-style-type",
]);

const convertPtToPx = (value: string): string =>
  value.replace(
    /([\d.]+)\s*pt\b/gi,
    (_, n: string) => `${(parseFloat(n) * PT_TO_PX).toFixed(1)}px`,
  );

// Chrome при копировании из редактора вшивает в HTML буфера обмена фон
// подложки под текстом (белый лист, серый холст #E8EAED вокруг листов) как
// inline background-color. Реальным выделением текста (жёлтый маркер и т.п.)
// такие нейтральные светлые фоны не являются — при вставке их надо вычищать,
// иначе вставленный текст получает серую «плашку». Насыщенные цвета
// (выделение маркером, заливка из Word) сохраняем.
const isUiBackground = (rawVal: string): boolean => {
  const v = rawVal.trim().toLowerCase();
  if (v === "transparent" || v === "white" || v === "none") return true;
  let r: number;
  let g: number;
  let b: number;
  let a = 1;
  const rgb = v.match(
    /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/,
  );
  const hex6 = v.match(/^#([0-9a-f]{6})$/);
  const hex3 = v.match(/^#([0-9a-f]{3})$/);
  if (rgb) {
    const [, red = "", green = "", blue = "", alpha] = rgb;
    r = +red;
    g = +green;
    b = +blue;
    if (alpha != null) a = parseFloat(alpha);
  } else if (hex6) {
    const [, digits = ""] = hex6;
    r = parseInt(digits.slice(0, 2), 16);
    g = parseInt(digits.slice(2, 4), 16);
    b = parseInt(digits.slice(4, 6), 16);
  } else if (hex3) {
    const [, digits = ""] = hex3;
    r = parseInt(digits.charAt(0).repeat(2), 16);
    g = parseInt(digits.charAt(1).repeat(2), 16);
    b = parseInt(digits.charAt(2).repeat(2), 16);
  } else {
    return false; // незнакомый формат — не трогаем
  }
  if (a === 0) return true;
  // Почти бесцветный светлый фон (белый, #E8EAED и близкие оттенки подложки)
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max - min <= 16 && min >= 200;
};

// Оставляем из инлайнового style только полезные для вёрстки текста свойства,
// переводя пункты в пиксели. Служебные mso-* и всё лишнее выкидываем.
export const sanitizeStyle = (styleText: string): string => {
  const out: string[] = [];
  styleText.split(";").forEach((decl) => {
    const idx = decl.indexOf(":");
    if (idx === -1) return;
    const prop = decl.slice(0, idx).trim().toLowerCase();
    const rawVal = decl.slice(idx + 1).trim();
    if (!prop || !rawVal || prop.startsWith("mso-")) return;
    if (!KEEP_STYLE_PROPS.has(prop)) return;
    if (prop === "background-color" && isUiBackground(rawVal)) return;
    // Word нередко проставляет «пустые» рамочные значения — пропускаем их.
    if (/^(0|0px|0pt|normal|auto|none|inherit|initial)$/i.test(rawVal)) {
      if (prop !== "list-style-type") return;
    }
    out.push(`${prop}: ${convertPtToPx(rawVal)}`);
  });
  return out.join("; ");
};
