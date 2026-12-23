import { useCabinetBorders } from "@shared/lib";

type TNavPlace = "top" | "side" | "bottom";

/**
 * Поверхность навигации: одна на все разделы портала, вид задаёт настройка
 * «Рамки блоков». Без рамок класс `ui-glass` снимаем: его важные правила живут в
 * слое и перебили бы любую свою заливку. Своё стекло задаёт borderlessNav.css.
 */
export const useNavSurface = (place: TNavPlace, borderedClass: string) => {
  const { hasBorders } = useCabinetBorders();
  return hasBorders ? borderedClass : `borderless-nav borderless-nav--${place}`;
};
