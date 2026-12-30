import { cn } from "@shared/lib";
import { PANEL_CLASS } from "../../../EmployeePage/model";

const BLOCK_CLASS = "animate-pulse bg-slate-500/15 motion-reduce:animate-none";

export const DocumentSkeleton = () => (
  <div role="status" aria-label="Загрузка документа" className="space-y-5 py-2">
    <div className="flex items-center gap-4">
      <div className={cn(BLOCK_CLASS, "size-9 shrink-0 rounded-full")} />
      <div className="min-w-0 flex-1 space-y-2">
        <div className={cn(BLOCK_CLASS, "h-3 w-32 max-w-full rounded-md")} />
        <div className={cn(BLOCK_CLASS, "h-6 w-72 max-w-full rounded-md")} />
        <div className={cn(BLOCK_CLASS, "h-4 w-56 max-w-full rounded-md")} />
      </div>
    </div>
    <div className={cn(PANEL_CLASS, "h-[60dvh] min-h-80")} />
  </div>
);
