import { useEffect, useState } from "react";
import { useProfileUrlState } from "@features/Profile";
import { AppRoutes } from "@shared/config";
import { pickUrlOption, useUrlSearchText } from "@shared/lib";
import {
  LAST_PAGE_STORAGE_PREFIX,
  PAGE_SORTS,
  PANES,
  type ILibrary,
  type INotePage,
  type TPageSort,
  type TPane,
} from "../model";
import { resolvePlace } from "./pages";

/** Имена не пересекаются с фильтрами реестра заметок: адрес у них общий. */
const PLACE_DEFAULTS = {
  book: "",
  section: "",
  page: "",
  pages: "updated",
  pane: "pages",
  find: "",
};

/** У заметки с сервера в адресе её id, у новой — локальный ключ. */
const getPageId = ({ key, noteId }: INotePage): string => (noteId === null ? key : String(noteId));

/** Где пользователь находится в блокноте. Место живёт в адресе и переживает F5. */
export const useNotebookPlace = (
  userId: string,
  library: ILibrary,
  allPages: readonly INotePage[],
  isSettled: boolean,
) => {
  const [state, setState] = useProfileUrlState(AppRoutes.PROFILE_TASKS, PLACE_DEFAULTS);
  const [lastPage] = useState(() => localStorage.getItem(LAST_PAGE_STORAGE_PREFIX + userId) ?? "");
  const [searchText, changeSearch] = useUrlSearchText(state.find, (find) => setState({ find }));

  const sort = pickUrlOption<TPageSort>(state.pages, PAGE_SORTS, "updated");
  const isFirstVisit = !state.book && !state.section && !state.page;
  const hasLastPage = allPages.some((page) => getPageId(page) === lastPage);
  const place = resolvePlace(
    library,
    allPages,
    {
      book: state.book,
      section: state.section,
      page: isFirstVisit && hasLastPage ? lastPage : state.page,
    },
    sort,
  );

  const book = place?.notebook.id ?? "";
  const section = place?.section?.id ?? "";
  const page = place?.page ? getPageId(place.page) : "";
  const isInUrl = state.book === book && state.section === section && state.page === page;

  // Открытую страницу закрепляем в адресе: иначе при сортировке по изменению её
  // место заняла бы другая прямо во время набора.
  useEffect(() => {
    if (!isSettled) return;
    if (page) localStorage.setItem(LAST_PAGE_STORAGE_PREFIX + userId, page);
    if (!isInUrl) setState({ book, section, page });
  }, [isSettled, isInUrl, book, section, page, userId, setState]);

  return {
    place,
    sort,
    pane: pickUrlOption<TPane>(state.pane, PANES, "pages"),
    searchText,
    changeSearch,
    setSort: (next: TPageSort) => setState({ pages: next }),
    setPane: (next: TPane) => setState({ pane: next }),
    openNotebook: (id: string) => setState({ book: id, section: "", page: "", pane: "sections" }),
    openSection: (notebookId: string, id: string) =>
      setState({ book: notebookId, section: id, page: "", pane: "pages" }),
    openPage: (target: INotePage) => setState({ page: getPageId(target), pane: "editor" }),
    openKey: (key: string) => setState({ page: key, pane: "editor" }),
  };
};

export type TNotebookPlace = ReturnType<typeof useNotebookPlace>;
