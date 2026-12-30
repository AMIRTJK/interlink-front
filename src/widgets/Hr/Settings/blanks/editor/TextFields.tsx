import { useRef } from "react";
import { cn } from "@shared/lib";
import { FIELD_CLASS, Segmented, type ISegment } from "../../common";
import {
  BLOCK_TEXT_MAX,
  REQUISITE_KEYS,
  REQUISITE_LABELS,
  TEXT_COLORS,
  TEXT_SIZES,
  type ITextBlock,
  type TBlockPatch,
} from "../model";
import { ALIGN_SEGMENTS } from "./alignSegments";
import { COLOR_LABELS, SIZE_LABELS } from "./labels";

interface IProps {
  block: ITextBlock;
  onChange: (patch: TBlockPatch) => void;
}

const SIZE_SEGMENTS = TEXT_SIZES.map((value) => ({ value, label: SIZE_LABELS[value] }));
const COLOR_SEGMENTS = TEXT_COLORS.map((value) => ({ value, label: COLOR_LABELS[value] }));
const WEIGHT_SEGMENTS: ISegment<"normal" | "bold">[] = [
  { value: "normal", label: "Обычное" },
  { value: "bold", label: "Жирное" },
];

export const TextFields = ({ block, onChange }: IProps) => {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  /** Выделение на момент ухода из поля; без него вставка идёт в конец. */
  const selectionRef = useRef<{ start: number; end: number } | null>(null);

  const insertToken = (label: string) => {
    const token = `{${label}}`;
    const { start, end } = selectionRef.current ?? {
      start: block.text.length,
      end: block.text.length,
    };
    const text = block.text.slice(0, start) + token + block.text.slice(end);
    if (text.length > BLOCK_TEXT_MAX) return;
    const caret = start + token.length;
    selectionRef.current = { start: caret, end: caret };
    onChange({ text });
    // Каретку ставим, когда поле уже получило новый текст.
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(caret, caret);
    });
  };

  return (
    <>
      <textarea
        ref={inputRef}
        value={block.text}
        maxLength={BLOCK_TEXT_MAX}
        rows={3}
        aria-label="Текст блока"
        placeholder="Введите текст"
        onChange={(e) => onChange({ text: e.target.value })}
        onBlur={(e) => {
          selectionRef.current = { start: e.target.selectionStart, end: e.target.selectionEnd };
        }}
        className={cn(FIELD_CLASS, "block min-h-16 resize-y py-2 leading-5")}
      />
      <div>
        <p className="mb-1.5 text-xs text-slate-600 dark:text-slate-300">
          Вставить реквизит организации
        </p>
        <div className="flex flex-wrap gap-1.5">
          {REQUISITE_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => insertToken(REQUISITE_LABELS[key])}
              className="cursor-pointer rounded-full border border-th-accent-500/30 bg-th-accent-500/10 px-2 py-0.5 text-[11.5px] text-th-accent-700 outline-th-accent-500 transition-colors hover:bg-th-accent-500/20 focus-visible:outline-2 dark:text-th-accent-400"
            >
              {`{${REQUISITE_LABELS[key]}}`}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-3">
        <Segmented
          label="Выравнивание"
          value={block.align}
          segments={ALIGN_SEGMENTS}
          onChange={(align) => onChange({ align })}
        />
        <Segmented
          label="Размер"
          value={block.size}
          segments={SIZE_SEGMENTS}
          onChange={(size) => onChange({ size })}
        />
        <Segmented
          label="Цвет"
          value={block.color}
          segments={COLOR_SEGMENTS}
          onChange={(color) => onChange({ color })}
        />
        <Segmented
          label="Начертание"
          value={block.isBold ? "bold" : "normal"}
          segments={WEIGHT_SEGMENTS}
          onChange={(weight) => onChange({ isBold: weight === "bold" })}
        />
      </div>
    </>
  );
};
