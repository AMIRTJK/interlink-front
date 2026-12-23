import { useCallback, useEffect, useMemo, useState, type RefObject } from "react";
import { X } from "lucide-react";
import { collectHeadings } from "./navigationPane/collect";
import type { HeadingItem, PaneTab } from "./navigationPane/model";
import { useNavigationScroll } from "./navigationPane/useNavigationScroll";
import { useNavigationSearch } from "./navigationPane/useNavigationSearch";
import { NavigationSearchBar } from "./navigationPane/NavigationSearchBar";
import {
  NavigationTabs,
  type TNavigationTab,
} from "./navigationPane/NavigationTabs";
import { NavigationHeadingsTab } from "./navigationPane/NavigationHeadingsTab";
import { NavigationPagesTab } from "./navigationPane/NavigationPagesTab";
import { NavigationResultsTab } from "./navigationPane/NavigationResultsTab";

// Область навигации как в Word («Вид → Область навигации», Ctrl+F): панель,
// пришвартованная слева от листа, с тремя вкладками — «Заголовки» (структура
// документа), «Страницы» (эскизы листов) и «Результаты» (совпадения поиска).
// Поиск подсвечивает все вхождения прямо в тексте и умеет ходить по ним
// стрелками, при вводе запроса Word сам переключается на «Результаты» — здесь
// так же.
//
// Подсветка сделана через CSS Custom Highlight API: он рисует выделение, не
// трогая DOM редактора. Это принципиально — оборачивать совпадения в <mark>
// внутри contenteditable значило бы менять тело письма и попадать в сохранение
// и в историю правок.

const isSameHeadings = (a: HeadingItem[], b: HeadingItem[]) =>
  a.length === b.length &&
  a.every(
    (item, i) =>
      item.level === b[i]?.level &&
      item.text === b[i]?.text &&
      item.top === b[i]?.top,
  );

interface IProps {
  onClose: () => void;
  editorRef: RefObject<HTMLDivElement | null>;
  scrollerRef: RefObject<HTMLDivElement | null>;
  headerRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLDivElement | null>;
  /** Меняется при любой правке — по нему пересобираем структуру и совпадения */
  editorContent: string;
  pageCount: number;
  pageStride: number;
  pageWidth: number;
  pageHeight: number;
  fontSize: number;
  /** Готовые страницы для эскизов; вызываем только на вкладке «Страницы» */
  getPages: () => string[];
}

export const NavigationPane = ({
  onClose,
  editorRef,
  scrollerRef,
  headerRef,
  canvasRef,
  editorContent,
  pageCount,
  pageStride,
  pageWidth,
  pageHeight,
  fontSize,
  getPages,
}: IProps) => {
  const [tab, setTab] = useState<PaneTab>("headings");
  const [headings, setHeadings] = useState<HeadingItem[]>([]);
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  const [thumbs, setThumbs] = useState<string[]>([]);

  // ===== Структура документа =====
  // Замеры снимаем следующим кадром, а не в теле эффекта: тело письма и его
  // разбивка на страницы правятся императивно (innerHTML + пагинатор), и на
  // момент коммита React раскладка ещё не финальная — offsetTop был бы старый.
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const next = collectHeadings(editorRef.current).map((h, index) => ({
        index,
        level: h.level,
        text: h.text,
        top: h.el.offsetTop,
      }));
      // Правка обычного текста заголовков не меняет — не перерисовываем панель.
      setHeadings((prev) => (isSameHeadings(prev, next) ? prev : next));
    });
    return () => window.cancelAnimationFrame(raf);
  }, [editorContent, pageCount, editorRef]);

  // ===== Эскизы страниц =====
  // Пересборка клонирует каждый блок документа, поэтому делаем её только на
  // открытой вкладке и с паузой после набора — иначе эскизы перестраивались бы
  // на каждое нажатие клавиши.
  useEffect(() => {
    if (tab !== "pages") return;
    const timer = window.setTimeout(() => setThumbs(getPages()), 300);
    return () => window.clearTimeout(timer);
  }, [tab, editorContent, pageCount, getPages]);

  const { activeHeading, currentPage, scrollToViewportTop, goToHeading, goToPage } =
    useNavigationScroll({
      editorRef,
      scrollerRef,
      headerRef,
      canvasRef,
      editorContent,
      pageCount,
      pageStride,
    });

  const { query, setQuery, hits, activeHit, goToHit, stepHit } =
    useNavigationSearch({
      editorRef,
      editorContent,
      pageCount,
      pageStride,
      scrollToViewportTop,
    });

  // Свернуть/развернуть ветку структуры. Свёрнутым считается заголовок, у
  // которого есть вложенные — скрываем всё до следующего заголовка того же или
  // более высокого уровня.
  const hiddenHeadings = useMemo(() => {
    const hidden = new Set<number>();
    headings.forEach((h, i) => {
      if (!collapsed.has(i)) return;
      for (let k = i + 1; k < headings.length; k++) {
        const nested = headings[k];
        if (!nested || nested.level <= h.level) break;
        hidden.add(k);
      }
    });
    return hidden;
  }, [headings, collapsed]);

  const hasChildren = useCallback(
    (i: number) => {
      const heading = headings[i];
      const next = headings[i + 1];
      return !!heading && !!next && next.level > heading.level;
    },
    [headings],
  );

  const toggleCollapsed = (i: number) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  const thumbScale = 168 / pageWidth;

  const tabs: TNavigationTab[] = [
    { key: "headings", label: "Заголовки" },
    { key: "pages", label: "Страницы", count: pageCount },
    { key: "results", label: "Результаты", count: hits.length },
  ];

  return (
    // Максимум высоты приходит от родителя (--icc-nav-max-h) и равен видимой
    // части экрана; списки вкладок прокручиваются внутри за счёт flex-1.
    <div
      className="ui-glass-overlay w-[264px] bg-white rounded-2xl border border-slate-200 shadow-xl flex flex-col overflow-hidden font-sans dark:bg-th-raised dark:border-th-high"
      style={{ maxHeight: "var(--icc-nav-max-h, 70vh)" }}
    >
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between flex-shrink-0 dark:border-th-high">
        <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">Навигация</span>
        <button
          type="button"
          onClick={onClose}
          className="hover:bg-slate-100 rounded-lg p-1 transition-colors text-slate-400 hover:text-slate-700 cursor-pointer dark:hover:bg-th-high dark:hover:text-slate-200"
          aria-label="Закрыть область навигации"
        >
          <X size={15} />
        </button>
      </div>

      <NavigationSearchBar
        query={query}
        hitsCount={hits.length}
        activeHit={activeHit}
        onQueryChange={(value) => {
          setQuery(value);
          // Word при вводе запроса сам показывает вкладку результатов
          if (value.trim()) setTab("results");
        }}
        onClear={() => setQuery("")}
        onStep={stepHit}
      />

      <NavigationTabs tabs={tabs} tab={tab} onChange={setTab} />

      <div className="flex-1 overflow-y-auto px-2 py-2 min-h-0">
        {tab === "headings" && (
          <NavigationHeadingsTab
            headings={headings}
            hiddenHeadings={hiddenHeadings}
            collapsed={collapsed}
            activeHeading={activeHeading}
            hasChildren={hasChildren}
            onToggle={toggleCollapsed}
            onGo={goToHeading}
          />
        )}

        {tab === "pages" && (
          <NavigationPagesTab
            pageCount={pageCount}
            currentPage={currentPage}
            thumbs={thumbs}
            pageWidth={pageWidth}
            pageHeight={pageHeight}
            thumbScale={thumbScale}
            fontSize={fontSize}
            onGo={goToPage}
          />
        )}

        {tab === "results" && (
          <NavigationResultsTab
            query={query}
            hits={hits}
            activeHit={activeHit}
            onGo={goToHit}
          />
        )}
      </div>
    </div>
  );
};
