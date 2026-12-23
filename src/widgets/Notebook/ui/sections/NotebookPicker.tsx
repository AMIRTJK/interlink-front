import { ChevronDown, NotebookText, Pencil, Plus, Trash2 } from "lucide-react";
import { cn } from "@shared/lib";
import { ActionsMenu, Tooltip } from "@shared/ui";
import type { INotebook } from "../../model";
import { TEXTS } from "../../texts";
import type { TDialog } from "../dialogs/model";
import { FOCUS_RING } from "../common/styles";

const ICON_SIZE = 16;

interface IProps {
  notebooks: INotebook[];
  current: INotebook;
  canEdit: boolean;
  onSelect: (id: string) => void;
  onDialog: (dialog: TDialog) => void;
}

export const NotebookPicker = ({ notebooks, current, canEdit, onSelect, onDialog }: IProps) => {
  const isOnly = notebooks.length === 1;
  const editItems = [
    { type: "divider" as const },
    {
      key: "create",
      icon: <Plus size={ICON_SIZE} />,
      label: TEXTS.createNotebook,
      onClick: () => onDialog({ kind: "create-notebook" }),
    },
    {
      key: "rename",
      icon: <Pencil size={ICON_SIZE} />,
      label: TEXTS.renameNotebook,
      onClick: () => onDialog({ kind: "rename-notebook", notebook: current }),
    },
    {
      key: "delete",
      icon: <Trash2 size={ICON_SIZE} />,
      label: isOnly ? TEXTS.lastNotebook : TEXTS.deleteNotebook,
      danger: !isOnly,
      disabled: isOnly,
      onClick: () => onDialog({ kind: "delete-notebook", notebook: current }),
    },
  ];

  return (
    <ActionsMenu
      items={[
        ...notebooks.map((notebook) => ({
          key: `notebook-${notebook.id}`,
          icon: <NotebookText size={ICON_SIZE} />,
          label: (
            <span className={cn("block max-w-60 truncate", notebook.id === current.id && "font-semibold")}>
              {notebook.title}
            </span>
          ),
          onClick: () => onSelect(notebook.id),
        })),
        ...(canEdit ? editItems : []),
      ]}
    >
      <button
        type="button"
        aria-label={`${TEXTS.notebookActions}: ${current.title}`}
        className={cn(
          "ui-glass-soft flex h-12 w-full cursor-pointer items-center gap-2.5 rounded-2xl border-0 px-3 text-left text-sm font-semibold text-slate-900 dark:text-white",
          FOCUS_RING,
        )}
      >
        <NotebookText size={18} aria-hidden className="shrink-0 text-th-accent-600 dark:text-th-accent-300" />
        <Tooltip title={current.title} placement="right">
          <span className="min-w-0 flex-1 truncate">{current.title}</span>
        </Tooltip>
        <ChevronDown size={16} aria-hidden className="shrink-0 opacity-60" />
      </button>
    </ActionsMenu>
  );
};
