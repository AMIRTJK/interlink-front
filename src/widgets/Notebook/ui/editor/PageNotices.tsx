import { cn } from "@shared/lib";
import { formatLongDate, formatTime } from "../../lib/dates";
import type { TNotebookActions } from "../../lib/useNotebookActions";
import type { INotePage, ISaveState } from "../../model";
import type { IResolutions } from "../../service/resolutions";
import { PROBLEM_TEXTS } from "../../texts";
import { Notice } from "../common/Notice";
import { FOCUS_RING, QUIET_BUTTON } from "../common/styles";

interface IProps {
  page: INotePage;
  states: ReadonlyMap<string, ISaveState>;
  resolutions: IResolutions;
  actions: TNotebookActions;
  /** Открывает другую страницу, если она ещё есть в списке. */
  onOpen: (key: string) => void;
}

/** Расхождения с сервером, в которых решение остаётся за пользователем. */
export const PageNotices = ({ page, states, resolutions, actions, onOpen }: IProps) => {
  const problem = states.get(page.key)?.serverProblem;
  const others = [...states].filter(
    ([key, state]) => key !== page.key && state.isUnsaved && state.serverProblem !== null,
  );

  const button = (label: string, onClick: () => void) => (
    <button key={label} type="button" onClick={onClick} className={cn(QUIET_BUTTON, FOCUS_RING)}>
      {label}
    </button>
  );
  const decide = (label: string, decision: (key: string) => Promise<void>) =>
    button(label, () => void actions.resolve(() => decision(page.key)));

  return (
    <div className="flex flex-col gap-2 empty:hidden">
      {problem?.kind === "conflict" && (
        <Notice
          tone="warning"
          actions={[
            decide(PROBLEM_TEXTS.keepMine, resolutions.keepMine),
            decide(PROBLEM_TEXTS.takeServer, resolutions.takeServer),
          ]}
        >
          {PROBLEM_TEXTS.conflict}
        </Notice>
      )}
      {problem?.kind === "missing" && (
        <Notice
          tone="warning"
          actions={[
            decide(PROBLEM_TEXTS.recreate, resolutions.recreate),
            decide(PROBLEM_TEXTS.drop, resolutions.drop),
          ]}
        >
          {PROBLEM_TEXTS.missing}
        </Notice>
      )}
      {others.map(([key, { title, serverProblem }]) => (
        <Notice key={key} tone="warning" actions={button(PROBLEM_TEXTS.openPage, () => onOpen(key))}>
          {`${PROBLEM_TEXTS.otherPage} «${title}». ${serverProblem?.message ?? ""}`}
        </Notice>
      ))}
      {!problem && page.backupSavedAt !== null && (
        <Notice
          tone="info"
          actions={[
            decide(PROBLEM_TEXTS.swap, resolutions.swapBackup),
            decide(PROBLEM_TEXTS.dropBackup, resolutions.dropBackup),
          ]}
        >
          {`${PROBLEM_TEXTS.backup}: ${formatLongDate(page.backupSavedAt)}, ${formatTime(page.backupSavedAt)}.`}
        </Notice>
      )}
    </div>
  );
};
