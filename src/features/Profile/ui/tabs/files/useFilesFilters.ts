import { AppRoutes } from "@shared/config";
import { parseUrlPage, pickUrlOption } from "@shared/lib";
import { useProfileUrlState } from "../../../lib/useProfileUrlState";
import { SORT_OPTIONS } from "./filesHeaderModel";
import type {
	TFilesSort,
	TFilesSortDir,
	TFilesViewContext,
} from "./filesTabModel";

type TActiveFolderId = number | "all";

const FILTER_DEFAULTS = {
	view: "personal",
	folder: "all",
	search: "",
	sort: "manual",
	dir: "desc",
	page: "1",
};

const VIEW_CONTEXTS: TFilesViewContext[] = [
	"personal",
	"shared",
	"favorites",
	"trash",
	"analytics",
	"ai",
];
const SORT_DIRS: TFilesSortDir[] = ["asc", "desc"];

const parseFolderId = (value: string): TActiveFolderId => {
	const id = Number(value);
	return Number.isInteger(id) && id > 0 ? id : "all";
};

/** Раздел, папка, поиск, сортировка и страница вкладки «Файлы» — в адресе страницы. */
export const useFilesFilters = () => {
	const [state, setState] = useProfileUrlState(
		AppRoutes.PROFILE_FILES,
		FILTER_DEFAULTS,
	);

	const sortDir = pickUrlOption(state.dir, SORT_DIRS, "desc");

	return {
		viewContext: pickUrlOption(state.view, VIEW_CONTEXTS, "personal"),
		activeFolderId: parseFolderId(state.folder),
		searchQuery: state.search,
		sortBy: pickUrlOption(state.sort, SORT_OPTIONS, "manual"),
		sortDir,
		filesPage: parseUrlPage(state.page),
		setViewContext: (view: TFilesViewContext) =>
			setState({ view, folder: "all", page: "1" }),
		setActiveFolderId: (id: TActiveFolderId) =>
			setState({ folder: String(id), page: "1" }),
		setSearchQuery: (search: string) => setState({ search, page: "1" }),
		setSortBy: (sort: TFilesSort) => setState({ sort, page: "1" }),
		toggleSortDir: () =>
			setState({ dir: sortDir === "asc" ? "desc" : "asc", page: "1" }),
		setFilesPage: (page: number) => setState({ page: String(page) }),
	};
};
