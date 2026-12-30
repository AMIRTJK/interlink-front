import { History } from "lucide-react";
import { EmptyState } from "@shared/ui";
import { NoBackendNote } from "../../common";

const HISTORY_ICON = (
  <span className="empty__icon" aria-hidden>
    <History size={28} strokeWidth={1.75} />
  </span>
);

export const HistoryTab = () => (
  <>
    <NoBackendNote>
      Журнал изменений должен вести сервер, а API для него ещё нет — сохранения сейчас не
      записываются.
    </NoBackendNote>
    <EmptyState
      icon={HISTORY_ICON}
      title="Изменений пока нет"
      description="Правки профиля появятся здесь, когда заработает журнал на сервере."
    />
  </>
);
