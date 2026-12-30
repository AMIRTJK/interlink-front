import { SlidersHorizontal } from "lucide-react";
import { Popover } from "antd";
import { cn } from "@shared/lib";
import { ToolButton } from "@shared/ui";
import { UNIT_KINDS, type IUnit } from "../model";
import { UnitKindLabel } from "../UnitKindLabel";

interface IProps {
  units: IUnit[];
  value: string;
  onChange: (kind: string) => void;
}

const OPTION =
  "flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm text-zinc-800 hover:bg-th-accent-500/10 dark:text-slate-100";
const COUNT = "text-xs text-zinc-500 dark:text-slate-400";

export const KindFilter = ({ units, value, onChange }: IProps) => (
  <Popover
    trigger="click"
    placement="bottom"
    arrow={false}
    content={
      <div className="w-72 max-w-[calc(100vw-4rem)] space-y-3 p-2">
        <h2 className="text-base font-semibold text-zinc-800 dark:text-slate-100">
          Показать на схеме
        </h2>
        <p className="text-xs leading-5 text-zinc-500 dark:text-slate-400">
          Выбранный тип подсвечивается, остальные элементы приглушаются.
        </p>
        <div className="grid gap-1">
          <button
            type="button"
            aria-pressed={!value}
            onClick={() => onChange("")}
            className={cn(OPTION, !value && "bg-th-accent-500/10 font-medium")}
          >
            Все типы
            <span className={COUNT}>{units.length}</span>
          </button>
          {UNIT_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              aria-pressed={value === kind}
              onClick={() => onChange(kind)}
              className={cn(OPTION, value === kind && "bg-th-accent-500/10 font-medium")}
            >
              <UnitKindLabel kind={kind} className="text-xs normal-case tracking-normal" />
              <span className={COUNT}>{units.filter((unit) => unit.kind === kind).length}</span>
            </button>
          ))}
        </div>
      </div>
    }
  >
    <span className="inline-flex">
      <ToolButton
        label="Фильтр структуры"
        icon={SlidersHorizontal}
        motion="filter"
        className={cn(value && "bg-th-accent-500/10")}
      >
        {value && (
          <span className="absolute -right-1 -top-1 size-2 rounded-full bg-th-accent-600" />
        )}
      </ToolButton>
    </span>
  </Popover>
);
