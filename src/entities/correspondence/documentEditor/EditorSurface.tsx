import {
  EDITOR_SURFACE_CLASS,
  editorSurfaceStyle,
} from "./editorSurfaceStyle";

import type {
  CSSProperties,
  FormEvent,
  KeyboardEvent,
  MouseEvent,
  RefObject,
} from "react";

interface IProps {
  editorRef: RefObject<HTMLDivElement | null>;
  isReadOnly: boolean;
  contentHeight: number;
  placeholder: string;
  onInput: (e?: FormEvent<HTMLDivElement>) => void;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
  onClick: (e: MouseEvent) => void;
  onMouseDown: (e: MouseEvent) => void;
  /** Поверх базового оформления: кегль документа, отступ под бланк. */
  style?: CSSProperties;
  /** Название поля для экранного диктора. */
  ariaLabel?: string;
}

export const EditorSurface = ({
  editorRef,
  isReadOnly,
  contentHeight,
  placeholder,
  onInput,
  onKeyDown,
  onClick,
  onMouseDown,
  style,
  ariaLabel,
}: IProps) => (
  <div
    ref={editorRef}
    contentEditable={!isReadOnly}
    suppressContentEditableWarning
    data-placeholder={placeholder}
    onInput={onInput}
    onKeyDown={onKeyDown}
    onClick={onClick}
    onMouseDown={onMouseDown}
    style={{ ...editorSurfaceStyle(contentHeight), ...style }}
    role={ariaLabel ? "textbox" : undefined}
    aria-multiline={ariaLabel ? true : undefined}
    aria-readonly={ariaLabel ? isReadOnly : undefined}
    aria-label={ariaLabel}
    className={EDITOR_SURFACE_CLASS}
  />
);
