import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { useFileShareNotifications } from "@features/notifications";
import { Loader } from "@shared/ui";
import { Notebook, PersonalTasksRegistry } from "./lib/notesModules";
import { useNotesView } from "./lib/useNotesView";

export const NotesTab = () => {
  const { isRegistry, canReturn, openRegistry, openNotebook } = useNotesView();
  const { unreadTasksCount } = useFileShareNotifications();

  return (
    <Suspense fallback={<Loader />}>
      {isRegistry ? (
        <div className="flex flex-col gap-4">
          {canReturn && (
            <button
              type="button"
              onClick={openNotebook}
              className="ui-glass-soft inline-flex h-10 cursor-pointer items-center gap-2 self-start rounded-xl border-0 px-4 text-sm font-semibold text-slate-800 outline-offset-2 outline-th-accent-500 focus-visible:outline-2 dark:text-slate-100"
            >
              <ArrowLeft size={16} aria-hidden />
              Вернуться в блокнот
            </button>
          )}
          <PersonalTasksRegistry />
        </div>
      ) : (
        <Notebook hasRegistryNews={unreadTasksCount > 0} onOpenRegistry={openRegistry} />
      )}
    </Suspense>
  );
};
