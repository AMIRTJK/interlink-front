import { useLayoutEffect, useRef } from "react";

interface IProps {
  id?: string;
  label: string;
  options: string[];
  highlighted: string;
  selected: string;
  onSelect: (option: string) => void;
}

const getOptionTone = (isHighlighted: boolean, isSelected: boolean): string => {
  if (isHighlighted) return "bg-th-accent-600! text-white!";
  const hover = "hover:bg-zinc-100! dark:hover:bg-th-high!";
  return isSelected
    ? `font-bold! text-th-accent-600! dark:text-th-accent-400! ${hover}`
    : `text-zinc-700! dark:text-slate-200! ${hover}`;
};

export const TimeOptions = ({ id, label, options, highlighted, selected, onSelect }: IProps) => {
  const listRef = useRef<HTMLDivElement>(null);

  // scrollIntoView прокрутил бы и саму модалку, поэтому двигаем только список.
  useLayoutEffect(() => {
    const list = listRef.current;
    const option = list?.querySelector<HTMLElement>('[data-highlighted="true"]');
    if (!list || !option) return;
    list.scrollTop = option.offsetTop - (list.clientHeight - option.offsetHeight) / 2;
  }, [highlighted, options.length]);

  return (
    <div
      ref={listRef}
      id={id}
      role="listbox"
      aria-label={label}
      // Клик по списку не должен уводить фокус из поля.
      onMouseDown={(e) => e.preventDefault()}
      className="ui-glass-overlay absolute! left-0! right-0! top-full! z-20! mt-1! max-h-48! overflow-y-auto! p-1.5! rounded-2xl! bg-white! dark:bg-th-raised! border! border-zinc-200! dark:border-th-high/50! shadow-lg! grid! grid-cols-4! gap-1!"
    >
      {options.map((option) => (
        <div
          key={option}
          role="option"
          aria-selected={option === selected}
          data-highlighted={option === highlighted}
          onClick={() => onSelect(option)}
          className={`py-1! rounded-lg! text-center! text-sm! tabular-nums! cursor-pointer! ${getOptionTone(option === highlighted, option === selected)}`}
        >
          {option}
        </div>
      ))}
    </div>
  );
};
