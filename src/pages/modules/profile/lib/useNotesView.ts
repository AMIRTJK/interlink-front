import { useProfileUrlState } from "@features/Profile";
import { AppRoutes } from "@shared/config";
import { useCabinetBorders } from "@shared/lib";

const REGISTRY_VIEW = "registry";
const VIEW_DEFAULTS = { view: "" };

/**
 * Вид вкладки «Мои заметки». С рамками блоков это всегда прежний реестр, без них —
 * блокнот, из которого реестр открывается отдельно; выбор хранится в адресе.
 */
export const useNotesView = () => {
  const { hasBorders } = useCabinetBorders();
  const [{ view }, setView] = useProfileUrlState(AppRoutes.PROFILE_TASKS, VIEW_DEFAULTS);
  const isRegistryChosen = view === REGISTRY_VIEW;

  return {
    isRegistry: hasBorders || isRegistryChosen,
    /** Реестр открыли из блокнота, и есть куда вернуться. */
    canReturn: !hasBorders && isRegistryChosen,
    openRegistry: () => setView({ view: REGISTRY_VIEW }),
    openNotebook: () => setView({ view: "" }),
  };
};
