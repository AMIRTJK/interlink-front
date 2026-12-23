import { useId, useState, type KeyboardEvent, type SubmitEvent } from "react";
import { Download, ExternalLink, Trash2, Unlink } from "lucide-react";
import { Input } from "antd";
import { cn } from "@shared/lib";
import { COMMON_TEXTS } from "@shared/config";
import type { NoteEditor } from "../../editor/NoteEditor";
import { applyLink, removeLink } from "../../editor/links";
import type { TPopoverTarget } from "../../editor/model";
import { normalizeLink } from "../../lib/links";
import { FOCUS_RING, PRIMARY_BUTTON, QUIET_BUTTON } from "../common/styles";
import type { IPopover } from "./useNoteEditor";

const TEXTS = {
  link: "Ссылка",
  url: "Адрес",
  text: "Текст ссылки",
  invalid: "Нужен адрес http, https или mailto",
  open: "Открыть",
  unlink: "Убрать ссылку",
  attachment: "Действия с файлом",
} as const;

const ICON_SIZE = 15;
const BUTTON = cn(QUIET_BUTTON, FOCUS_RING);

type TCommand = (command: (editor: NoteEditor) => void) => void;

interface ILinkFormProps {
  target: Extract<TPopoverTarget, { kind: "link" }>;
  onCommand: TCommand;
}

const LinkForm = ({ target, onCommand }: ILinkFormProps) => {
  const id = useId();
  const [url, setUrl] = useState(target.url);
  const [text, setText] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);
  const { element } = target;
  const savedUrl = normalizeLink(target.url);

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    const href = normalizeLink(url);
    if (href) onCommand((editor) => applyLink(editor, element, href, text));
    else setIsInvalid(true);
  };

  return (
    <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
      <label htmlFor={`${id}-url`} className="text-[13px] font-medium">
        {TEXTS.url}
      </label>
      <Input
        id={`${id}-url`}
        autoFocus={target.shouldFocus}
        value={url}
        placeholder="https://"
        status={isInvalid ? "error" : undefined}
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? `${id}-error` : undefined}
        onChange={(event) => {
          setUrl(event.target.value);
          setIsInvalid(false);
        }}
      />
      {isInvalid && (
        <p id={`${id}-error`} role="alert" className="m-0 text-[13px] text-red-700 dark:text-red-300">
          {TEXTS.invalid}
        </p>
      )}
      {target.isTextNeeded && (
        <>
          <label htmlFor={`${id}-text`} className="text-[13px] font-medium">
            {TEXTS.text}
          </label>
          <Input id={`${id}-text`} value={text} onChange={(event) => setText(event.target.value)} />
        </>
      )}
      <div className="mt-1 flex flex-wrap gap-2">
        <button type="submit" className={cn(PRIMARY_BUTTON, FOCUS_RING, "h-8 rounded-lg px-3 text-[13px]")}>
          {COMMON_TEXTS.save}
        </button>
        {savedUrl && (
          <a
            href={savedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(BUTTON, "no-underline")}
          >
            <ExternalLink size={ICON_SIZE} aria-hidden />
            {TEXTS.open}
          </a>
        )}
        {element && (
          <button
            type="button"
            className={BUTTON}
            onClick={() => onCommand((editor) => removeLink(editor, element))}
          >
            <Unlink size={ICON_SIZE} aria-hidden />
            {TEXTS.unlink}
          </button>
        )}
      </div>
    </form>
  );
};

interface IProps {
  popover: IPopover;
  onCommand: TCommand;
  onDownload: (id: string) => void;
  onClose: () => void;
}

export const EditorPopover = ({ popover, onCommand, onDownload, onClose }: IProps) => {
  const { target, top, left } = popover;

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    // Esc закрывает только эту панель, а не полный экран.
    event.preventDefault();
    onClose();
    onCommand((editor) => editor.focus());
  };

  return (
    <div
      role="dialog"
      aria-label={target.kind === "link" ? TEXTS.link : TEXTS.attachment}
      onKeyDown={handleKeyDown}
      className="ui-glass-overlay absolute z-20 w-80 max-w-full rounded-2xl p-3 text-sm text-slate-800 shadow-xl dark:text-slate-100"
      style={{ top, left }}
    >
      {target.kind === "link" ? (
        <LinkForm target={target} onCommand={onCommand} />
      ) : (
        <div className="flex flex-col gap-2.5">
          <p className="m-0 truncate px-1 font-medium">{target.name}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              autoFocus={target.shouldFocus}
              className={BUTTON}
              onClick={() => onDownload(target.id)}
            >
              <Download size={ICON_SIZE} aria-hidden />
              {COMMON_TEXTS.download}
            </button>
            <button
              type="button"
              className={cn(BUTTON, "text-red-700 dark:text-red-300")}
              onClick={() => onCommand((editor) => editor.removeAttachment(target.element))}
            >
              <Trash2 size={ICON_SIZE} aria-hidden />
              {COMMON_TEXTS.delete}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
