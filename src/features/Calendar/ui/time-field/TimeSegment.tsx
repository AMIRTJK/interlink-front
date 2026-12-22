import { useRef, useState, type ChangeEvent, type ClipboardEvent, type KeyboardEvent, type RefObject } from "react";
import { filterSegmentOptions, padSegment, sanitizeSegment, type TTimeSegment } from "../../lib/timeSegments";
import { TimeOptions } from "./TimeOptions";

interface IProps {
  id?: string;
  segment: TTimeSegment;
  label: string;
  value: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onCommit: (value: string) => void;
  /** Значение выбрано — фокус на следующую часть (если она есть). */
  onNext?: (firstDigit?: string) => void;
  onPrev?: () => void;
  onPasteTime: (text: string) => boolean;
  /** Первая цифра, переданная из предыдущей части при сплошном вводе «2333». */
  seed: string | null;
  onSeedUsed?: () => void;
}

export const TimeSegment = ({
  id,
  segment,
  label,
  value,
  inputRef,
  onCommit,
  onNext,
  onPrev,
  onPasteTime,
  seed,
  onSeedUsed,
}: IProps) => {
  const [isOpen, setIsOpen] = useState(false);
  // null — пользователь ещё ничего не набрал, показываем сохранённое значение.
  const [query, setQuery] = useState<string | null>(null);
  const [activeOption, setActiveOption] = useState<string | null>(null);

  // Набранное, но не выбранное. Ref, потому что переход фокуса вызывает blur в том же
  // обработчике: состояние ещё старое, и «2» перезаписала бы выбранные «20».
  const pendingRef = useRef<string | null>(null);

  const typed = query ?? seed;
  const options = filterSegmentOptions(typed ?? "", segment);
  const fallbackOption = !typed && options.includes(value) ? value : (options[0] ?? value);
  const highlighted = activeOption && options.includes(activeOption) ? activeOption : fallbackOption;
  const listId = id ? `${id}-${segment}-list` : undefined;

  const reset = () => {
    pendingRef.current = null;
    setQuery(null);
    setActiveOption(null);
    onSeedUsed?.();
  };

  const handleSelect = (option: string) => {
    onCommit(option);
    reset();
    if (onNext) onNext();
    else setIsOpen(false);
  };

  const handleFocus = () => {
    setIsOpen(true);
    inputRef.current?.select();
  };

  const handleBlur = () => {
    const pending = pendingRef.current ?? seed;
    if (pending) onCommit(padSegment(Number(pending)));
    reset();
    setIsOpen(false);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Час набран полностью, третья цифра относится уже к минутам.
    if (onNext && typed?.length === 2 && /^\d{3}$/.test(raw) && raw.startsWith(typed)) {
      onCommit(typed);
      reset();
      onNext(raw[2]);
      return;
    }
    const next = sanitizeSegment(raw, segment);
    if (next === null) return;
    setIsOpen(true);
    setActiveOption(null);
    onSeedUsed?.();
    pendingRef.current = next;
    setQuery(next);
    if (next.length === 2) onCommit(next);
  };

  const moveActive = (step: number) => {
    setIsOpen(true);
    const index = options.indexOf(highlighted);
    setActiveOption(options[(index + step + options.length) % options.length] ?? null);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp":
        e.preventDefault();
        moveActive(e.key === "ArrowDown" ? 1 : -1);
        break;
      case "Enter":
        // Иначе Enter отправит форму раньше, чем выбрано время.
        if (!isOpen) break;
        e.preventDefault();
        handleSelect(highlighted);
        break;
      case ":":
      case ".":
        e.preventDefault();
        onNext?.();
        break;
      case "ArrowRight":
        if (!onNext || e.currentTarget.selectionEnd !== e.currentTarget.value.length) break;
        e.preventDefault();
        onNext();
        break;
      case "ArrowLeft":
        if (!onPrev || e.currentTarget.selectionStart !== 0) break;
        e.preventDefault();
        onPrev();
        break;
      case "Backspace":
        if (!onPrev || typed !== "") break;
        e.preventDefault();
        onPrev();
        break;
      case "Escape":
        // Первый Escape закрывает только список; модалка слушает Escape на window.
        if (!isOpen) break;
        e.stopPropagation();
        setIsOpen(false);
        reset();
        break;
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    if (!onPasteTime(e.clipboardData.getData("text"))) return;
    e.preventDefault();
    reset();
    setIsOpen(false);
  };

  return (
    <>
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        role="combobox"
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={listId}
        placeholder="--"
        value={typed ?? value}
        onFocus={handleFocus}
        onClick={() => setIsOpen(true)}
        onBlur={handleBlur}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        className="w-7! p-0! border-0! bg-transparent! outline-none! text-center! text-sm! tabular-nums! rounded-md! text-zinc-700! dark:text-slate-200! placeholder:text-zinc-400! dark:placeholder:text-slate-500! focus:bg-th-accent-500/15!"
      />
      {isOpen && (
        <TimeOptions
          id={listId}
          label={label}
          options={options}
          highlighted={highlighted}
          selected={value}
          onSelect={handleSelect}
        />
      )}
    </>
  );
};
