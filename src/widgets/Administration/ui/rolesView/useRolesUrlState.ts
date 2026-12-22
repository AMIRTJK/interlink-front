import { parseUrlPage, useUrlSearchText, useUrlState } from "@shared/lib";

/** Значение `role` в адресе, когда панель роли закрыта; пустое — первая роль. */
const PANEL_CLOSED = "none";

const URL_DEFAULTS = { role: "", search: "", page: "1" };

/** Выбранная роль, поиск и страница экрана ролей; живут в адресе страницы. */
export const useRolesUrlState = (roleIds: string[], isRolesLoading: boolean) => {
  const [state, setState] = useUrlState(URL_DEFAULTS);
  const [searchInput, handleSearchChange] = useUrlSearchText(state.search, (search) =>
    setState({ search, page: "1" }),
  );

  const drawerOpen = state.role !== PANEL_CLOSED;
  const firstRoleId = roleIds[0] ?? null;
  const urlRoleId = roleIds.includes(state.role) ? state.role : firstRoleId;

  return {
    searchInput,
    handleSearchChange,
    searchQuery: state.search,
    currentPage: parseUrlPage(state.page),
    setCurrentPage: (page: number) => setState({ page: String(page) }),
    drawerOpen,
    openRoleId: drawerOpen ? urlRoleId : null,
    /** Роль из адреса ещё не сопоставлена со списком: запрос без неё был бы лишним. */
    isRolePending: drawerOpen && state.role !== "" && isRolesLoading,
    openRole: (roleId: string) =>
      setState({ role: roleId === firstRoleId ? "" : roleId, page: "1" }),
    closeRole: () => setState({ role: PANEL_CLOSED, page: "1" }),
  };
};
