import { SPACER_ATTR } from "../../lib/constants";

/**
 * Служебная распорка: нередактируемый блок нужной высоты, которым содержимое
 * сдвигается на начало следующего листа. При сохранении распорки вырезаются.
 *
 * События мыши распорка ПРИНИМАЕТ (никакого `pointer-events: none`): только так
 * над ней стоит курсор-стрелка вместо курсора набора, и только так mousedown по
 * ней виден обработчику редактора, который гасит его и не даёт браузеру
 * поставить каретку в остаток листа (handleEditorMouseDown).
 */
export const makeSpacer = (h: number): HTMLElement => {
  const s = document.createElement("div");
  s.setAttribute(SPACER_ATTR, "1");
  s.setAttribute("contenteditable", "false");
  s.setAttribute("aria-hidden", "true");
  s.style.height = `${Math.max(0, h)}px`;
  s.style.width = "100%";
  s.style.userSelect = "none";
  s.style.cursor = "default";
  return s;
};
