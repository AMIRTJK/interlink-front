type TNavPlace = "top" | "side" | "bottom";

export interface INavSurfaceProps {
  /** Навигация без рамок (личный кабинет); без пропа вид прежний. */
  isBorderless?: boolean;
}

/**
 * Поверхность навигации. Без рамок класс `ui-glass` снимаем: его важные правила
 * живут в слое и перебили бы любую свою заливку. Плотность под эффект «стекла»
 * задаёт сам borderlessNav.css.
 */
export const getNavSurface = (
  isBorderless: boolean | undefined,
  place: TNavPlace,
  borderedClass: string,
) =>
  isBorderless ? `borderless-nav borderless-nav--${place}` : borderedClass;
