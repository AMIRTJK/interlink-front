import { useRef } from "react";
import { ChevronDown, Link2, LoaderCircle, Paperclip, Redo2, Undo2 } from "lucide-react";
import { cn } from "@shared/lib";
import { ActionsMenu } from "@shared/ui";
import type { IFormatState } from "../../editor/model";
import type { NoteEditor } from "../../editor/NoteEditor";
import { openLinkForm } from "../../editor/links";
import { ATTACHMENT_MAX_MB } from "../../model";
import { TEXTS } from "../../texts";
import { BACKEND_TEXTS } from "../backend/backendGaps";
import { IconButton } from "../common/IconButton";
import { FOCUS_RING } from "../common/styles";
import { BLOCK_LABELS, BLOCK_TYPES, INLINE_ITEMS, LIST_ITEMS, TOOLBAR_TEXTS } from "./toolbarItems";

interface IProps {
  format: IFormatState;
  isAttaching: boolean;
  /** Файлы хранятся в браузере: без его хранилища прикрепить их нельзя. */
  canAttach: boolean;
  /** Выполняет команду, если редактор ещё открыт. */
  onCommand: (command: (editor: NoteEditor) => void) => void;
}

const Gap = () => <span aria-hidden className="w-3 shrink-0" />;

export const EditorToolbar = ({ format, isAttaching, canAttach, onCommand }: IProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      role="toolbar"
      aria-label={TOOLBAR_TEXTS.toolbar}
      // Нажатие мышью не должно уводить каретку и выделение из текста.
      onMouseDown={(event) => event.preventDefault()}
      className="flex shrink-0 flex-wrap items-center gap-0.5 bg-[rgb(var(--th-overlay-rgb)/0.035)] px-3 py-2 @3xl:px-6"
    >
      <IconButton
        label={TOOLBAR_TEXTS.undo}
        hint={TOOLBAR_TEXTS.undoHint}
        Icon={Undo2}
        disabled={!format.canUndo}
        onClick={() => onCommand((editor) => editor.move(-1))}
      />
      <IconButton
        label={TOOLBAR_TEXTS.redo}
        hint={TOOLBAR_TEXTS.redoHint}
        Icon={Redo2}
        disabled={!format.canRedo}
        onClick={() => onCommand((editor) => editor.move(1))}
      />
      <Gap />
      <ActionsMenu
        items={BLOCK_TYPES.map((type) => ({
          key: type,
          label: (
            <span className={cn(type === format.block && "font-semibold")}>{BLOCK_LABELS[type]}</span>
          ),
          onClick: () => onCommand((editor) => editor.setBlock(type)),
        }))}
      >
        <button
          type="button"
          aria-label={`${TOOLBAR_TEXTS.block}: ${BLOCK_LABELS[format.block]}`}
          className={cn(
            "ui-glass-soft flex h-9 w-40 cursor-pointer items-center justify-between gap-2 rounded-xl border-0 px-3 text-sm font-medium text-slate-800 dark:text-slate-100",
            FOCUS_RING,
          )}
        >
          {BLOCK_LABELS[format.block]}
          <ChevronDown size={15} aria-hidden className="opacity-60" />
        </button>
      </ActionsMenu>
      <Gap />
      {INLINE_ITEMS.map(({ key, label, hint, Icon }) => (
        <IconButton
          key={key}
          label={label}
          hint={hint}
          Icon={Icon}
          isActive={format.inline[key]}
          disabled={key === "bold" && /^h/.test(format.block)}
          onClick={() => onCommand((editor) => editor.toggleInline(key))}
        />
      ))}
      <Gap />
      {LIST_ITEMS.map(({ key, label, hint, Icon }) => (
        <IconButton
          key={key}
          label={label}
          hint={hint}
          Icon={Icon}
          isActive={format.list === key}
          onClick={() => onCommand((editor) => editor.toggleList(key))}
        />
      ))}
      <Gap />
      <IconButton
        label={TOOLBAR_TEXTS.link}
        hint={TOOLBAR_TEXTS.linkHint}
        Icon={Link2}
        isActive={format.isLink}
        onClick={() => onCommand(openLinkForm)}
      />
      {canAttach && (
        <>
          <IconButton
            label={isAttaching ? TEXTS.attaching : TOOLBAR_TEXTS.attach}
            hint={`${TOOLBAR_TEXTS.attach} (до ${ATTACHMENT_MAX_MB} МБ). ${BACKEND_TEXTS.mark}`}
            Icon={isAttaching ? LoaderCircle : Paperclip}
            disabled={isAttaching}
            className={cn(isAttaching && "[&_svg]:animate-spin motion-reduce:[&_svg]:animate-none")}
            onClick={() => fileInputRef.current?.click()}
          />
          <input
            ref={fileInputRef}
            type="file"
            multiple
            hidden
            onChange={(event) => {
              const files = [...(event.target.files ?? [])];
              // Иначе тот же файл второй раз подряд не выбрать.
              event.target.value = "";
              if (files.length > 0) onCommand((editor) => editor.options.onFiles(files));
            }}
          />
        </>
      )}
    </div>
  );
};
