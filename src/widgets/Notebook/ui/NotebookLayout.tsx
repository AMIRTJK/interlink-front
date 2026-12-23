import { useState, type ReactNode } from "react";
import { cn } from "@shared/lib";
import { COLLAPSED_STORAGE_KEY, type TLayoutMode, type TPane } from "../model";
import { SectionsColumn, type ISectionsProps } from "./sections/SectionsColumn";
import { SectionsRail } from "./sections/SectionsRail";

const ZONES = {
  sections: "bg-slate-200/45 dark:bg-th-deep/45",
  pages: "bg-slate-100/60 dark:bg-th-base/45",
  /** Стекло листа почти прозрачно, а текст читают долго: своя плотная заливка. */
  editor: "bg-white/80 dark:bg-th-raised/75",
};

const COLLAPSED = "on";

interface IProps {
  mode: TLayoutMode;
  pane: TPane;
  sections: ISectionsProps;
  pages: ReactNode;
  editor: ReactNode;
}

/** Три зоны листа: рядом, со свёрнутыми разделами или по одной на телефоне. */
export const NotebookLayout = ({ mode, pane, sections, pages, editor }: IProps) => {
  const [isCollapsed, setIsCollapsed] = useState(
    () => localStorage.getItem(COLLAPSED_STORAGE_KEY) === COLLAPSED,
  );
  /** На средней ширине колонка раскрывается поверх списка страниц и только на время. */
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const changeCollapsed = (next: boolean) => {
    setIsCollapsed(next);
    localStorage.setItem(COLLAPSED_STORAGE_KEY, next ? COLLAPSED : "off");
  };

  if (mode === "narrow") {
    if (pane === "sections") {
      return (
        <div className={cn("h-full", ZONES.sections)}>
          <SectionsColumn {...sections} />
        </div>
      );
    }
    return pane === "pages" ? (
      <div className={cn("h-full", ZONES.pages)}>{pages}</div>
    ) : (
      <div className={cn("@container h-full", ZONES.editor)}>{editor}</div>
    );
  }

  const isMedium = mode === "medium";
  const isRail = isMedium || isCollapsed;
  const closeDrawer = () => setIsDrawerOpen(false);

  return (
    <div className="relative flex h-full">
      <div className={cn("shrink-0", isRail ? "w-14" : "w-64", ZONES.sections)}>
        {isRail ? (
          <SectionsRail
            place={sections.place}
            hasRegistryNews={sections.hasRegistryNews}
            onExpand={() => (isMedium ? setIsDrawerOpen(true) : changeCollapsed(false))}
            onSelectSection={sections.onSelectSection}
            onOpenRegistry={sections.onOpenRegistry}
          />
        ) : (
          <SectionsColumn {...sections} onCollapse={() => changeCollapsed(true)} />
        )}
      </div>
      <div className={cn("shrink-0", isMedium ? "w-64" : "w-72", ZONES.pages)}>{pages}</div>
      <div className={cn("@container min-w-0 flex-1", ZONES.editor)}>{editor}</div>

      {isMedium && isDrawerOpen && (
        <>
          <div aria-hidden onClick={closeDrawer} className="absolute inset-0 z-30 bg-th-deep/25" />
          <div
            onKeyDown={(event) => {
              if (event.key !== "Escape" || event.defaultPrevented) return;
              event.preventDefault();
              closeDrawer();
            }}
            className="absolute inset-y-0 left-0 z-40 w-72 shadow-2xl ui-glass-overlay"
          >
            <SectionsColumn
              {...sections}
              onSelectSection={(id) => {
                sections.onSelectSection(id);
                closeDrawer();
              }}
              onCollapse={closeDrawer}
            />
          </div>
        </>
      )}
    </div>
  );
};
