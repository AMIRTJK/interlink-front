import { LayoutGrid, List } from "lucide-react";
import { cn, pickUrlOption, useUrlState } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import type { ITimesheet } from "../../model";
import { MUTED } from "../common/classes";
import { UNIT_GRID, UnitRow, UnitTile } from "./UnitEntry";

const VIEWS = [
  { value: "list", label: "Список", icon: List },
  { value: "cards", label: "Карточки", icon: LayoutGrid },
] as const;
const VIEW_VALUES = ["list", "cards"] as const;
const URL_DEFAULTS = { unitsView: "list" };

interface IProps {
  sheets: ITimesheet[];
  onOpen: (sheetId: string) => void;
}

export const UnitViews = ({ sheets, onOpen }: IProps) => {
  const [urlState, setUrlState] = useUrlState(URL_DEFAULTS);
  const view = pickUrlOption(urlState.unitsView, VIEW_VALUES, "list");

  return (
    <div className="px-3 pb-5 sm:px-6">
      <div
        role="group"
        aria-label="Вид табелей подразделений"
        className="ui-toolbar mb-5 inline-flex gap-1 rounded-xl bg-zinc-500/10 p-1"
      >
        {VIEWS.map(({ value, label, icon: Icon }) => (
          <Tooltip key={value} title={label}>
            <button
              type="button"
              aria-label={label}
              aria-pressed={view === value}
              onClick={() => setUrlState({ unitsView: value })}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium",
                view === value
                  ? "bg-white text-zinc-800 shadow-xs dark:bg-th-high dark:text-slate-100"
                  : MUTED,
              )}
            >
              <Icon className="size-4" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          </Tooltip>
        ))}
      </div>

      {sheets.length === 0 && (
        <p
          className={cn(
            "rounded-2xl border border-dashed border-zinc-300 px-6 py-12 text-center text-sm dark:border-th-high",
            MUTED,
          )}
        >
          В этом месяце сервер не вернул ни одного сотрудника.
        </p>
      )}
      {sheets.length > 0 && view === "cards" && (
        <ul aria-label="Карточки подразделений" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sheets.map((sheet) => (
            <li key={sheet.id}>
              <UnitTile sheet={sheet} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      )}
      {sheets.length > 0 && view === "list" && (
        <>
          <div
            aria-hidden="true"
            className={cn("mb-2 hidden gap-4 px-4 py-3 text-xs font-medium lg:grid", UNIT_GRID, MUTED)}
          >
            <span>Подразделение</span>
            <span>Табельщик</span>
            <span className="text-center">Сотрудники</span>
            <span className="text-center">Часы</span>
            <span>Состояние / подписи</span>
            <span />
          </div>
          <ul aria-label="Список подразделений" className="space-y-1">
            {sheets.map((sheet) => (
              <li key={sheet.id}>
                <UnitRow sheet={sheet} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};
