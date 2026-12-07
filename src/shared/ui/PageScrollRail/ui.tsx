import type { RefObject } from "react";
import { usePageScrollRail } from "./lib/usePageScrollRail";
import "./style.css";

interface IProps {
  /**
   * Контейнер с собственной прокруткой. Без него рельс следит за окном.
   * Контейнеру нужен класс ui-scroll-rail-host — он прячет нативную полосу.
   */
  scrollerRef?: RefObject<HTMLElement | null>;
}

/**
 * Полоса прокрутки страницы поверх контента. Нативная полоса у корня скрыта
 * (global.css): она отнимает ширину, и страницы со скроллом и без него
 * сдвигались при переключении. Рельс скрыт от скринридеров — прокрутка
 * с клавиатуры и колесом остаётся нативной.
 */
export const PageScrollRail = ({ scrollerRef }: IProps = {}) => {
  const { railRef, thumbRef, streakRef } = usePageScrollRail(scrollerRef);

  return (
    <div
      ref={railRef}
      className="ui-scroll-rail"
      data-scrollable="false"
      data-active="false"
      data-dir="down"
      aria-hidden="true"
    >
      <div className="ui-scroll-rail__track" />
      <div className="ui-scroll-rail__ticks" />
      <div ref={thumbRef} className="ui-scroll-rail__thumb">
        <div ref={streakRef} className="ui-scroll-rail__streak" />
        <div className="ui-scroll-rail__core" />
      </div>
    </div>
  );
};
