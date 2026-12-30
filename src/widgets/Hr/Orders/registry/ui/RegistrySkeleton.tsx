import { cn } from "@shared/lib";
import type { TRegistryView } from "../model";

const ITEMS = ["a", "b", "c", "d", "e", "f"];
const BLOCK_CLASS = "animate-pulse bg-slate-500/15 motion-reduce:animate-none";

/** Повторяет раскладку списка, чтобы страница не прыгала после загрузки. */
export const RegistrySkeleton = ({ view }: { view: TRegistryView }) => (
  <div role="status" aria-label="Загрузка приказов">
    {view === "cards" ? (
      <div className="hr-orders-grid">
        {ITEMS.map((key) => (
          <div key={key} className={cn(BLOCK_CLASS, "h-[290px] rounded-[20px]")} />
        ))}
      </div>
    ) : (
      <div className="ui-glass overflow-hidden rounded-2xl border border-zinc-200 bg-white/40 dark:border-th-high/50 dark:bg-th-raised/90">
        <div className="h-10" />
        {ITEMS.map((key) => (
          <div
            key={key}
            className="flex h-[56px] items-center gap-6 border-t border-zinc-200 px-3 dark:border-th-high/60"
          >
            <div className={cn(BLOCK_CLASS, "h-4 w-1/4 rounded-md")} />
            <div className={cn(BLOCK_CLASS, "h-4 w-1/3 rounded-md")} />
          </div>
        ))}
      </div>
    )}
  </div>
);
