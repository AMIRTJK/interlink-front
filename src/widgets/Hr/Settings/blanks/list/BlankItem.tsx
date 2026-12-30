import { cn } from "@shared/lib";
import { CARD_CLASS } from "../../common";
import { BlankChips } from "../BlankChips";
import { formatUpdatedAt, type TBlanksView } from "../lib";
import type { IBlank } from "../model";
import { paperGradient } from "../paperThemes";
import { A4Sheet } from "../sheet";
import { BlankActions, type IBlankHandlers } from "./BlankActions";

interface IProps extends IBlankHandlers {
  blank: IBlank;
  view: TBlanksView;
  isSelected: boolean;
}

/** Бланк в списке: карточка с миниатюрой либо строка реестра. */
export const BlankItem = ({ blank, view, isSelected, ...handlers }: IProps) => {
  const name = (
    <h3 className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
      {blank.name}
    </h3>
  );
  const updated = (
    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
      В шаблонах: 0 · {formatUpdatedAt(blank.updatedAt)}
    </p>
  );
  return (
    <article
      className={cn(
        CARD_CLASS,
        "relative overflow-hidden",
        isSelected && "xl:ring-2 xl:ring-th-accent-500",
      )}
    >
      <div className="h-1" style={{ background: paperGradient(blank.theme) }} />
      {/* Выбор нужен боковой панели; там, где она скрыта, работает «Просмотр A4». */}
      <button
        type="button"
        onClick={() => handlers.onSelect(blank)}
        aria-pressed={isSelected}
        aria-label={`Показать в панели: ${blank.name}`}
        className="absolute inset-0 z-[1] hidden cursor-pointer rounded-2xl outline-th-accent-500 -outline-offset-4 focus-visible:outline-2 xl:block"
      />
      {view === "cards" ? (
        <>
          <div
            className="h-32 overflow-hidden border-b border-zinc-200 bg-slate-500/5 pt-3 dark:border-th-high/70"
            aria-hidden
          >
            <div className="mx-auto w-[46%]">
              <A4Sheet blank={blank} />
            </div>
          </div>
          <div className="space-y-2 p-3.5">
            <BlankChips blank={blank} />
            <div className="space-y-0.5">
              {name}
              {updated}
            </div>
            <BlankActions blank={blank} {...handlers} />
          </div>
        </>
      ) : (
        <div className="space-y-2 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <div className="min-w-0 max-w-full">{name}</div>
            <BlankChips blank={blank} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <div className="min-w-0">{updated}</div>
            <BlankActions blank={blank} {...handlers} />
          </div>
        </div>
      )}
    </article>
  );
};
