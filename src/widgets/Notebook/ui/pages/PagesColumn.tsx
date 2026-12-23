import { useDeferredValue } from "react";
import { ArrowDownWideNarrow, ChevronLeft, FilePlus2, FolderPlus, Plus, Search, SearchX, X } from "lucide-react";
import { cn } from "@shared/lib";
import { ActionsMenu } from "@shared/ui";
import { searchPages, type IPlace } from "../../lib/pages";
import type { TNotebookPlace } from "../../lib/useNotebookPlace";
import { useNow } from "../../lib/useNow";
import { PAGE_SORTS, type ILibrary, type INotePage } from "../../model";
import { SORT_LABELS, TEXTS } from "../../texts";
import { IconButton } from "../common/IconButton";
import { Placeholder } from "../common/Placeholder";
import { FIELD, PRIMARY_BUTTON, ZONE_LABEL, FOCUS_RING } from "../common/styles";
import { PageRow } from "./PageRow";

interface IProps {
  library: ILibrary;
  allPages: INotePage[];
  place: IPlace;
  navigation: TNotebookPlace;
  onCreate: () => void;
  onOpenPage: (page: INotePage) => void;
  /** На телефоне: вернуться к разделам. */
  onBack?: () => void;
}

export const PagesColumn = ({ library, allPages, place, navigation, onCreate, onOpenPage, onBack }: IProps) => {
  const now = useNow();
  const { sort, setSort, searchText, changeSearch } = navigation;
  const query = useDeferredValue(searchText).trim();
  const hits = query ? searchPages(library, allPages, place.sections, query) : [];
  const isEmpty = query ? hits.length === 0 : place.pages.length === 0;
  const getDate = (page: INotePage) => (sort === "created" ? page.createdAt : page.updatedAt);
  const activeKey = place.page?.key;

  return (
    <section aria-label={TEXTS.pages} className="flex h-full min-h-0 flex-col gap-3 p-4">
      <div className="flex h-9 items-center gap-2">
        {onBack && <IconButton label={TEXTS.toSections} Icon={ChevronLeft} onClick={onBack} />}
        <h2 className={cn(ZONE_LABEL, "min-w-0 flex-1 truncate")}>
          {onBack && place.section ? place.section.title : TEXTS.pages}
        </h2>
        <ActionsMenu
          items={PAGE_SORTS.map((key) => ({
            key,
            label: <span className={cn(key === sort && "font-semibold")}>{SORT_LABELS[key]}</span>,
            onClick: () => setSort(key),
          }))}
        >
          <IconButton
            label={`${TEXTS.sort}: ${SORT_LABELS[sort]}`}
            Icon={ArrowDownWideNarrow}
          />
        </ActionsMenu>
      </div>

      {place.section && (
        <button type="button" onClick={onCreate} className={cn(PRIMARY_BUTTON, FOCUS_RING, "shrink-0")}>
          <Plus size={17} aria-hidden />
          {TEXTS.newPage}
        </button>
      )}
      <div className="relative shrink-0">
        <Search
          size={16}
          aria-hidden
          className="pointer-events-none absolute left-3 top-3 z-10 text-slate-500 dark:text-slate-400"
        />
        <input
          type="text"
          role="searchbox"
          aria-label={TEXTS.search}
          placeholder={TEXTS.search}
          value={searchText}
          onChange={(event) => changeSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !searchText) return;
            // Esc сначала очищает поиск, а не закрывает полный экран.
            event.preventDefault();
            changeSearch("");
          }}
          className={cn(FIELD, "px-9")}
        />
        {searchText && (
          <IconButton
            label={TEXTS.clearSearch}
            Icon={X}
            onClick={() => changeSearch("")}
            className="absolute right-0.5 top-0.5 z-10"
          />
        )}
      </div>

      <div className="-mx-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-1">
        {isEmpty && query && (
          <Placeholder Icon={SearchX} title={TEXTS.nothingFound} hint={TEXTS.nothingFoundHint} />
        )}
        {isEmpty && !query && (
          <Placeholder
            Icon={place.section ? FilePlus2 : FolderPlus}
            title={place.section ? TEXTS.emptySectionTitle : TEXTS.noSectionTitle}
            hint={place.section ? TEXTS.emptySectionHint : TEXTS.noSectionHint}
          />
        )}
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {query
            ? hits.map((hit) => (
                <PageRow
                  key={hit.page.key}
                  page={hit.page}
                  hit={hit}
                  date={getDate(hit.page)}
                  now={now}
                  isActive={hit.page.key === activeKey}
                  onSelect={() => onOpenPage(hit.page)}
                />
              ))
            : place.pages.map((page) => (
                <PageRow
                  key={page.key}
                  page={page}
                  date={getDate(page)}
                  now={now}
                  isActive={page.key === activeKey}
                  onSelect={() => onOpenPage(page)}
                />
              ))}
        </ul>
      </div>
    </section>
  );
};
