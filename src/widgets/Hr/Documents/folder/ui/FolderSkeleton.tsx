import { cn } from "@shared/lib";
import { PANEL_CLASS } from "../../../EmployeePage/model";

const BLOCK_CLASS = "animate-pulse bg-slate-500/15 motion-reduce:animate-none";
const ROWS = ["w-1/2", "w-2/5", "w-3/5"];

export const EmployeeCardSkeleton = () => (
  <div role="status" aria-label="Загрузка" className={cn(PANEL_CLASS, "flex gap-5 p-5")}>
    <div className={cn(BLOCK_CLASS, "size-[84px] shrink-0 rounded-[20px]")} />
    <div className="flex-1 space-y-3 pt-2">
      <div className={cn(BLOCK_CLASS, "h-5 w-3/5 rounded-md")} />
      <div className={cn(BLOCK_CLASS, "h-4 w-2/5 rounded-md")} />
    </div>
  </div>
);

export const DocumentsSkeleton = () => (
  <div
    role="status"
    aria-label="Загрузка документов"
    className={cn(PANEL_CLASS, "divide-y divide-zinc-200 dark:divide-th-high/60")}
  >
    {ROWS.map((width) => (
      <div key={width} className="flex items-center gap-4 px-5 py-4">
        <div className={cn(BLOCK_CLASS, "size-10 shrink-0 rounded-xl")} />
        <div className="flex-1 space-y-2">
          <div className={cn(BLOCK_CLASS, "h-4 rounded-md", width)} />
          <div className={cn(BLOCK_CLASS, "h-3 w-1/4 rounded-md")} />
        </div>
      </div>
    ))}
  </div>
);
