import type { ILibrary } from "../../model";
import { toServerTitle } from "../../lib/content";
import type { TNotebookActions } from "../../lib/useNotebookActions";
import { ConfirmDialog } from "./ConfirmDialog";
import { DIALOG_TEXTS, type TDialog } from "./model";
import { MovePageDialog } from "./MovePageDialog";
import { NameDialog } from "./NameDialog";

interface IProps {
  dialog: TDialog;
  library: ILibrary;
  actions: TNotebookActions;
  onClose: () => void;
}

export const NotebookDialogs = ({ dialog, library, actions, onClose }: IProps) => {
  switch (dialog.kind) {
    case "create-notebook":
      return (
        <NameDialog
          heading={DIALOG_TEXTS.createNotebook}
          placeholder={DIALOG_TEXTS.notebookPlaceholder}
          onSubmit={actions.createNotebook}
          onClose={onClose}
        />
      );
    case "rename-notebook":
      return (
        <NameDialog
          heading={DIALOG_TEXTS.renameNotebook}
          placeholder={DIALOG_TEXTS.notebookPlaceholder}
          initialName={dialog.notebook.title}
          onSubmit={(name) => actions.renameNotebook(dialog.notebook, name)}
          onClose={onClose}
        />
      );
    case "create-section":
      return (
        <NameDialog
          heading={DIALOG_TEXTS.createSection}
          placeholder={DIALOG_TEXTS.sectionPlaceholder}
          initialColor="sky"
          onSubmit={(name, color) => actions.createSection(dialog.notebookId, name, color)}
          onClose={onClose}
        />
      );
    case "edit-section":
      return (
        <NameDialog
          heading={DIALOG_TEXTS.editSection}
          placeholder={DIALOG_TEXTS.sectionPlaceholder}
          initialName={dialog.section.title}
          initialColor={dialog.section.color}
          onSubmit={(name, color) => actions.editSection(dialog.section, name, color)}
          onClose={onClose}
        />
      );
    case "delete-notebook":
      return (
        <ConfirmDialog
          heading={DIALOG_TEXTS.deleteNotebook(dialog.notebook.title)}
          hint={DIALOG_TEXTS.deleteNotebookHint}
          onConfirm={() => actions.deleteNotebook(dialog.notebook)}
          onClose={onClose}
        />
      );
    case "delete-section":
      return (
        <ConfirmDialog
          heading={DIALOG_TEXTS.deleteSection(dialog.section.title)}
          hint={DIALOG_TEXTS.deleteSectionHint}
          onConfirm={() => actions.deleteSection(dialog.section.id)}
          onClose={onClose}
        />
      );
    case "delete-page":
      return (
        <ConfirmDialog
          heading={DIALOG_TEXTS.deletePage(toServerTitle(dialog.page.title))}
          hint={DIALOG_TEXTS.deletePageHint}
          onConfirm={() => actions.deletePage(dialog.page)}
          onClose={onClose}
        />
      );
    case "move-page":
      return (
        <MovePageDialog
          page={dialog.page}
          library={library}
          onMove={(sectionId) => actions.movePage(dialog.page, sectionId)}
          onClose={onClose}
        />
      );
  }
};
