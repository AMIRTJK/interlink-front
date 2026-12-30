import { Popover } from "antd";
import { SlidersHorizontal } from "lucide-react";
import { cn } from "@shared/lib";
import { ToolButton } from "@shared/ui";
import { showNotReady } from "../../lib";
import { NO_API_LABEL, PERIOD_STATE_META, PERIOD_STATES } from "../../model";
import { HOVER, MUTED, TEXT } from "../common/classes";

export const StateFilter = () => (
  <Popover
    trigger="click"
    placement="bottom"
    arrow={false}
    content={
      <div className="w-64 max-w-[calc(100vw-4rem)] space-y-3 p-2">
        <h2 className={cn("text-base font-semibold", TEXT)}>Состояние месяца</h2>
        <div className="grid gap-1">
          <p
            className={cn(
              "rounded-xl bg-th-accent-500/10 px-3 py-2 text-sm font-medium",
              TEXT,
            )}
          >
            Все месяцы
          </p>
          {PERIOD_STATES.map((state) => (
            <button
              key={state}
              type="button"
              onClick={() => showNotReady("Состояние месяца")}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm",
                TEXT,
                HOVER,
              )}
            >
              <span>{PERIOD_STATE_META[state].label}</span>
              <span className={cn("text-xs", MUTED)}>{NO_API_LABEL}</span>
            </button>
          ))}
        </div>
      </div>
    }
  >
    <span className="inline-flex">
      <ToolButton label="Фильтр табелей" icon={SlidersHorizontal} motion="filter" />
    </span>
  </Popover>
);
