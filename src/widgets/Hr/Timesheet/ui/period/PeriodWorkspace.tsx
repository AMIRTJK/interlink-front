import { lazy, Suspense, useState } from "react";
import { Button } from "antd";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import { showNotReady, type TPeriod } from "../../lib";
import type { TTimesheetData } from "../../api/useTimesheetData";
import { PeriodStateBadge } from "../common/Badges";
import { HOVER, MUTED, SURFACE, TEXT } from "../common/classes";
import { OrganizationSelect } from "../common/OrganizationSelect";
import { PeriodStages } from "./PeriodStages";
import { SummaryCard } from "./SummaryCard";
import { UnitViews } from "./UnitViews";

const AddUnitModal = lazy(() =>
  import("./AddUnitModal").then((m) => ({ default: m.AddUnitModal })),
);

interface IProps {
  period: TPeriod;
  organization: TTimesheetData["organization"];
  onBack: () => void;
  onOpenSheet: (sheetId: string) => void;
}

export const PeriodWorkspace = ({ period, organization, onBack, onOpenSheet }: IProps) => {
  const [isAddOpen, setIsAddOpen] = useState(false);

  return (
    <div className="ts-scope">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          aria-label="К реестру табелей"
          onClick={onBack}
          className={cn(
            "ui-glass-soft grid size-10 shrink-0 place-items-center rounded-full border border-zinc-200 bg-white dark:border-th-high/50 dark:bg-th-raised",
            TEXT,
            HOVER,
          )}
        >
          <ArrowLeft className="size-4" />
        </button>
        <div className="min-w-[calc(100%-3.25rem)] flex-1 sm:min-w-0">
          <p className={cn("mb-1 text-[10px] font-semibold uppercase tracking-[0.2em]", MUTED)}>
            Рабочее пространство месяца
          </p>
          <h1 className={cn("text-3xl font-semibold tracking-tight sm:text-4xl", TEXT)}>
            Табели · {period.title}
          </h1>
        </div>
        <OrganizationSelect organization={organization} />
        <PeriodStateBadge state={period.state} />
        <Tooltip title="Удалить табель за месяц">
          <button
            type="button"
            aria-label="Удалить табель за месяц"
            onClick={() => showNotReady("Удаление табеля")}
            className={cn(
              "grid size-9 place-items-center rounded-xl hover:bg-red-500/10 hover:text-red-500",
              MUTED,
            )}
          >
            <Trash2 className="size-4" />
          </button>
        </Tooltip>
      </div>

      <div data-period-tone={period.state ?? "none"} className="mt-7 space-y-6">
        {!period.isSingle && <PeriodStages period={period} />}
        <SummaryCard period={period} onOpen={onOpenSheet} />
        {!period.isSingle && (
          <section
            aria-label="Табели подразделений"
            className={cn(SURFACE, "overflow-hidden rounded-2xl")}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 p-6">
              <div>
                <h2 className={cn("text-xl font-semibold tracking-tight", TEXT)}>
                  Табели подразделений{" "}
                  <span className={cn("ml-2 text-base font-normal", MUTED)}>
                    {period.units.length}
                  </span>
                </h2>
                <p className={cn("mt-1 text-sm", MUTED)}>
                  Выберите подразделение, чтобы открыть его табель.
                </p>
              </div>
              <Button
                icon={<Plus className="size-4" />}
                onClick={() => setIsAddOpen(true)}
              >
                Создать табель подразделения
              </Button>
            </div>
            <UnitViews sheets={period.units} onOpen={onOpenSheet} />
          </section>
        )}
      </div>
      {isAddOpen && (
        <Suspense fallback={null}>
          <AddUnitModal
            sheets={period.units}
            organization={organization}
            onClose={() => setIsAddOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
};
