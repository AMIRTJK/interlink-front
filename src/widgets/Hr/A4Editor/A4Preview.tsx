import {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type Ref,
} from "react";
import type { IDocumentContent } from "../Documents/model";
import type { IBlank } from "../Settings/blanks/model";
import { useA4Document } from "./lib/useA4Document";
import type { IA4EditorHandle } from "./model";
import { A4Canvas } from "./ui/A4Canvas";
import "./a4-document.css";

interface IProps {
  ref?: Ref<{ print: () => void }>;
  /** Читается один раз: другой текст открывают с новым `key`. */
  content: IDocumentContent;
  blank: IBlank | null;
  /** 1 — натуральный размер; «по ширине» считает `getPreviewFitScale`. */
  scale: number;
}

// Редактор забирает Tab себе: ссылка в тексте не выпустила бы фокус из листа.
const keepNativeKeys = (event: KeyboardEvent) => event.stopPropagation();

/**
 * Листы A4 только для чтения: разбивка, бланк и печать те же, что в редакторе.
 * В обе стороны прокручивает родитель, иначе нижняя полоса ушла бы под последний лист.
 */
export const A4Preview = ({ ref, content, blank, scale }: IProps) => {
  const handleRef = useRef<IA4EditorHandle>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const sheet = useA4Document({ ref: handleRef, initialContent: content, getBlank: () => blank });
  const { viewScaleRef } = sheet;

  // До первой разбивки: она идёт в ближайшем кадре и меряет строки уже в этом масштабе.
  useLayoutEffect(() => {
    viewScaleRef.current = scale;
  }, [scale, viewScaleRef]);

  useImperativeHandle(ref, () => ({ print: () => handleRef.current?.print() }), []);

  return (
    <div className="w-max min-w-full *:px-3!" onKeyDownCapture={keepNativeKeys}>
      <A4Canvas sheet={sheet} isReadOnly viewportRef={viewportRef} scale={scale} />
    </div>
  );
};
