import { cn } from "@shared/lib";
import { PANEL_CLASS } from "../model";

const BLOCK_CLASS = "animate-pulse bg-slate-500/15 motion-reduce:animate-none";

/** Повторяет раскладку страницы, чтобы она не прыгала после загрузки. */
export const PageSkeleton = () => (
  <div role="status" aria-label="Загрузка" className="space-y-4">
    <div className={cn(PANEL_CLASS, "flex gap-5 p-5 shadow-sm")}>
      <div className={cn(BLOCK_CLASS, "size-[84px] shrink-0 rounded-[20px]")} />
      <div className="flex-1 space-y-3 pt-1">
        <div className={cn(BLOCK_CLASS, "h-5 w-3/5 rounded-md")} />
        <div className={cn(BLOCK_CLASS, "h-4 w-2/5 rounded-md")} />
      </div>
    </div>
    <div className={cn(PANEL_CLASS, "h-[42px] rounded-xl!")} />
    <div className={cn(PANEL_CLASS, "grid gap-3 p-5 sm:grid-cols-2")}>
      {["a", "b", "c", "d", "e", "f"].map((key) => (
        <div key={key} className={cn(BLOCK_CLASS, "h-[70px] rounded-2xl")} />
      ))}
    </div>
  </div>
);
