import type { INotePage, ISaveState } from "../model";
import { SAVE_TEXTS } from "../texts";

export interface ISaveStatus {
  kind: "draft" | "saving" | "saved" | "warning" | "error";
  label: string;
  hint: string;
  canRetry: boolean;
}

/** Состояние словами: отдельно видно, что дошло до сервера, а что осталось здесь. */
export const getSaveStatus = (page: INotePage, state: ISaveState | undefined): ISaveStatus => {
  const problem = state?.serverProblem;
  if (problem) {
    const canRetry = problem.kind === "failed" && !state.isSaving;
    return state.localError
      ? {
          kind: "error",
          label: SAVE_TEXTS.failed,
          hint: `${problem.message}. ${state.localError} ${SAVE_TEXTS.failedHint}`,
          canRetry,
        }
      : {
          kind: "warning",
          label: SAVE_TEXTS.localOnly,
          hint: `${problem.message}. ${SAVE_TEXTS.localOnlyHint}`,
          canRetry,
        };
  }
  if (state?.isUnsaved || state?.isSaving) {
    return { kind: "saving", label: SAVE_TEXTS.saving, hint: SAVE_TEXTS.savingHint, canRetry: false };
  }
  if (page.noteId === null && !page.isUnsent) {
    return { kind: "draft", label: SAVE_TEXTS.draft, hint: SAVE_TEXTS.draftHint, canRetry: false };
  }
  if (state?.localError) {
    return {
      kind: "warning",
      label: SAVE_TEXTS.textOnly,
      hint: `${SAVE_TEXTS.textOnlyHint} ${state.localError}`,
      canRetry: false,
    };
  }
  return { kind: "saved", label: SAVE_TEXTS.saved, hint: SAVE_TEXTS.savedHint, canRetry: false };
};
