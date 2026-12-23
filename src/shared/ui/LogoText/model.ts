/**
 * Кириллица и цифры в геометрии логотипа (`shared/ui/Logo`): высота знака 109,
 * «Е» из трёх полос, «А» без перекладины. Готового шрифта нет: в Orbitron только
 * латиница. Букв ровно столько, сколько нужно дням недели и месяцам.
 * Контуры — осевые линии под обводку `GLYPH_STROKE`.
 */
export const GLYPH_HEIGHT = 109;
export const GLYPH_STROKE = 19;

export const DEFAULT_GLYPH_GAP = 56;
/** У цифр одна ширина, чтобы время не дрожало на каждой секунде. */
const DIGIT_WIDTH = 120;

interface IGlyph {
  width: number;
  path: string;
}

const digit = (path: string): IGlyph => ({ width: DIGIT_WIDTH, path });

const GLYPHS: Record<string, IGlyph> = {
  " ": { width: 40, path: "" },
  ":": { width: 19, path: "M9.5 24V43M9.5 66V85" },
  ",": { width: 24, path: "M16 88L6 124" },
  "–": { width: 70, path: "M0 54.5H70" },
  А: { width: 168, path: "M2 122L84 16L166 122" },
  Б: { width: 130, path: "M122 9H9.5V100H97a23 23 0 0 0 0-46H9.5" },
  В: { width: 130, path: "M9.5 0V109M9.5 9H97a22.75 22.75 0 0 1 0 45.5H9.5M97 54.5a22.75 22.75 0 0 1 0 45.5H9.5" },
  Г: { width: 112, path: "M112 9H9.5V109" },
  Д: { width: 150, path: "M9.5 109V86H140.5V109M32 86V9H118V86" },
  Е: { width: 124, path: "M0 9H124M0 54.5H124M0 100H124" },
  И: { width: 150, path: "M9.5 0V109M140.5 0V109M9.5 104L140.5 5" },
  Й: { width: 150, path: "M9.5 36V109M140.5 36V109M9.5 104L140.5 41M46 0a29 19 0 0 0 58 0" },
  К: { width: 134, path: "M9.5 0V109M9.5 54.5H58M124-4L58 54.5L124 113" },
  Л: { width: 134, path: "M124.5 109V9H52L10 122" },
  М: { width: 160, path: "M9.5 109V14L80 78L150.5 14V109" },
  Н: { width: 126, path: "M9.5 0V109M116.5 0V109M9.5 54.5H116.5" },
  О: { width: 150, path: "M55 9H95a45.5 45.5 0 0 1 0 91H55a45.5 45.5 0 0 1 0-91z" },
  П: { width: 126, path: "M9.5 109V9H116.5V109" },
  Р: { width: 128, path: "M9.5 109V9H92a26 26 0 0 1 0 52H9.5" },
  С: { width: 124, path: "M124 9H55a45.5 45.5 0 0 0 0 91H124" },
  Т: { width: 139, path: "M0 9H139M69.5 9V109" },
  У: { width: 139, path: "M134-10L36 119M4-10L82 58" },
  Ф: { width: 160, path: "M80 0V109M48 18H112a35 35 0 0 1 0 70H48a35 35 0 0 1 0-70z" },
  Ц: { width: 140, path: "M9.5 0V88H130.5V109M108 0V88" },
  Ч: { width: 126, path: "M9.5 0V36a24 24 0 0 0 24 24H116.5M116.5 0V109" },
  Ь: { width: 126, path: "M9.5 0V100H92a23 23 0 0 0 0-46H9.5" },
  Ю: { width: 176, path: "M9.5 0V109M9.5 54.5H50M95 9H121a45.5 45.5 0 0 1 0 91H95a45.5 45.5 0 0 1 0-91z" },
  Я: { width: 128, path: "M118.5 109V9H36a23 23 0 0 0 0 46H118.5M70 55L6 117" },
  "0": digit("M33 9H87a23.5 23.5 0 0 1 23.5 23.5v44A23.5 23.5 0 0 1 87 100H33A23.5 23.5 0 0 1 9.5 76.5v-44A23.5 23.5 0 0 1 33 9z"),
  "1": digit("M28 9H64V109"),
  "2": digit("M0 9H87a22.75 22.75 0 0 1 0 45.5H32.5A23 22.75 0 0 0 9.5 77V100H120"),
  "3": digit("M0 9H87a22.75 22.75 0 0 1 0 45.5H24M87 54.5a22.75 22.75 0 0 1 0 45.5H0"),
  "4": digit("M9.5 0V70H120M90 30V109"),
  "5": digit("M116 9H9.5V54.5H87a22.75 22.75 0 0 1 0 45.5H0"),
  "6": digit("M112 9H33A23.5 23.5 0 0 0 9.5 32.5V100H87a22.75 22.75 0 0 0 0-45.5H9.5"),
  "7": digit("M0 9H100L46 118"),
  "8": digit("M33 9H87a22.75 22.75 0 0 1 0 45.5H33a22.75 22.75 0 0 1 0-45.5zM33 54.5H87a22.75 22.75 0 0 1 0 45.5H33a22.75 22.75 0 0 1 0-45.5z"),
  "9": digit("M8 100H87a23.5 23.5 0 0 0 23.5-23.5V9H33a22.75 22.75 0 0 0 0 45.5H110.5"),
};

interface IPlacedGlyph {
  x: number;
  path: string;
}

/** Расставляет знаки в строку; знаки вне набора пропускает. */
export const layoutLogoText = (
  text: string,
  gap = DEFAULT_GLYPH_GAP,
): { width: number; glyphs: IPlacedGlyph[] } => {
  const glyphs: IPlacedGlyph[] = [];
  let x = 0;
  for (const char of text.toUpperCase()) {
    const glyph = GLYPHS[char];
    if (!glyph) continue;
    glyphs.push({ x, path: glyph.path });
    x += glyph.width + gap;
  }
  return { width: Math.max(x - gap, 0), glyphs };
};
