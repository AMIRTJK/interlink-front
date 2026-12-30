import type { MouseEvent, RefObject } from "react";
import { EditorSurface, snapCaretOutOfPageGap, SPACER_ATTR } from "@entities/correspondence";
import type { TA4Document } from "../lib/useA4Document";
import {
  BASE_FONT_SIZE,
  BASE_LINE_HEIGHT,
  PAGE_GAP,
  PAGE_HEIGHT,
  PAGE_STRIDE,
  PAGE_WIDTH,
} from "../model";
import { BlankLayer } from "./BlankLayer";

interface IProps {
  sheet: TA4Document;
  isReadOnly: boolean;
  viewportRef: RefObject<HTMLDivElement | null>;
  scale: number;
}

const isPageGap = ({ target }: MouseEvent) =>
  target instanceof Element && target.closest(`[${SPACER_ATTR}]`) !== null;

/** Листы с текстом. Масштаб — через transform: на разбивку по страницам он не влияет. */
export const A4Canvas = ({ sheet, isReadOnly, viewportRef, scale }: IProps) => {
  const { editorRef, blankRef, core, commands, blank, margin, contentHeight, offset, pageCount } =
    sheet;
  const height = pageCount * PAGE_STRIDE - PAGE_GAP;

  // В просвет между листами курсор не ставим: набранное там не попало бы на печать.
  const handleMouseDown = (event: MouseEvent) => {
    if (isPageGap(event)) event.preventDefault();
  };
  const handleClick = (event: MouseEvent) => {
    if (isReadOnly || isPageGap(event) || !editorRef.current) return;
    snapCaretOutOfPageGap(editorRef.current, event.clientY);
  };

  return (
    <div className="px-3 py-4 sm:px-6">
      <div ref={viewportRef} className="overflow-x-auto pb-6">
        <div
          className="relative mx-auto"
          style={{ width: PAGE_WIDTH * scale, height: height * scale }}
        >
          <div
            className="absolute left-0 top-0 origin-top-left"
            style={{ width: PAGE_WIDTH, height, padding: margin, transform: `scale(${scale})` }}
          >
            {Array.from({ length: pageCount }, (_, index) => (
              <div
                key={index}
                className="ui-doc-paper absolute left-0 w-full bg-white shadow-[0_4px_18px_rgb(15_23_42/0.14)]"
                style={{ top: index * PAGE_STRIDE, height: PAGE_HEIGHT }}
              />
            ))}
            {blank && <BlankLayer ref={blankRef} blank={blank} />}
            <div className="hr-a4-doc">
              <EditorSurface
                editorRef={editorRef}
                isReadOnly={isReadOnly}
                contentHeight={contentHeight}
                placeholder="Начните вводить текст документа"
                ariaLabel="Текст документа"
                onInput={core.handleEditorInput}
                // Редактор забирает Tab себе и при чтении: фокус застрял бы на ссылке в тексте.
                onKeyDown={isReadOnly ? () => undefined : commands.handleKeyDown}
                onClick={handleClick}
                onMouseDown={handleMouseDown}
                style={{
                  // Интервал первого абзаца не должен сдвигать весь текст относительно листов.
                  display: "flow-root",
                  fontSize: BASE_FONT_SIZE,
                  lineHeight: BASE_LINE_HEIGHT,
                  paddingTop: offset,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
