import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ConfirmDialog } from "../common";
import { CreateBlank } from "./CreateBlank";
import { BlankEditor } from "./editor";
import { createBlankCopy, insertCopy, putBlank, INITIAL_LIST_STATE } from "./lib";
import { BlankPreviewDialog } from "./list/BlankPreview";
import { BlanksList } from "./list/BlanksList";
import type { IBlank } from "./model";
import { createBlank } from "./presets";

interface IProps {
  blanks: IBlank[];
  updateBlanks: (change: (current: IBlank[]) => IBlank[]) => boolean;
  onDirtyChange: (isDirty: boolean) => void;
  /** Выполнит действие сразу или после согласия потерять правки. */
  guard: (action: () => void) => void;
}

type TScreen = { type: "list" } | { type: "create" } | { type: "editor"; blank: IBlank };

const LIST_SCREEN: TScreen = { type: "list" };

export const BlanksTab = ({ blanks, updateBlanks, onDirtyChange, guard }: IProps) => {
  const [screen, setScreen] = useState<TScreen>(LIST_SCREEN);
  const [listState, setListState] = useState(INITIAL_LIST_STATE);
  const [previewing, setPreviewing] = useState<IBlank | null>(null);
  const [deleting, setDeleting] = useState<IBlank | null>(null);

  const openEditor = (blank: IBlank) => setScreen({ type: "editor", blank });

  const handleSave = (blank: IBlank) => {
    const isSaved = updateBlanks((current) => putBlank(current, blank));
    if (isSaved) setListState((prev) => ({ ...prev, selectedId: blank.id }));
    return isSaved;
  };

  const handleDuplicate = (blank: IBlank) => {
    const copy = createBlankCopy(blank);
    if (updateBlanks((current) => insertCopy(current, blank.id, copy))) {
      setListState((prev) => ({ ...prev, selectedId: copy.id }));
    }
  };

  const handleDelete = () => {
    if (deleting) updateBlanks((current) => current.filter(({ id }) => id !== deleting.id));
    setDeleting(null);
  };

  if (screen.type === "create") {
    return (
      <CreateBlank
        onBack={() => setScreen(LIST_SCREEN)}
        onPick={(kind) => openEditor(createBlank(kind))}
      />
    );
  }
  if (screen.type === "editor") {
    return (
      <BlankEditor
        initial={screen.blank}
        onSave={handleSave}
        onDirtyChange={onDirtyChange}
        onBack={() => guard(() => setScreen(LIST_SCREEN))}
      />
    );
  }

  return (
    <>
      <BlanksList
        blanks={blanks}
        state={listState}
        onStateChange={(patch) => setListState((prev) => ({ ...prev, ...patch }))}
        onCreate={() => setScreen({ type: "create" })}
        onPreview={setPreviewing}
        onEdit={openEditor}
        onDuplicate={handleDuplicate}
        onDelete={setDeleting}
      />
      <AnimatePresence>
        {previewing && (
          <BlankPreviewDialog
            key="preview"
            blank={previewing}
            onClose={() => setPreviewing(null)}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {deleting && (
          <ConfirmDialog
            key="delete"
            title="Удалить бланк?"
            text={`Бланк «${deleting.name}» будет удалён из этого браузера. Восстановить его не получится.`}
            confirmText="Удалить"
            onConfirm={handleDelete}
            onClose={() => setDeleting(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
};
