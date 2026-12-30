import { cn } from "@shared/lib";
import type { TRegistryView } from "../model";

const ITEMS = ["a", "b", "c", "d", "e", "f"];
const BLOCK_CLASS = "animate-pulse bg-slate-500/15 motion-reduce:animate-none";

/** Повторяет раскладку списка, чтобы страница не прыгала после загрузки. */
export const RegistrySkeleton = ({ view }: { view: TRegistryView }) => (
  <div role="status" aria-label="Загрузка документов">
    {view === "cards" ? (
      <div className="hr-docs-grid">
        {ITEMS.map((key) => (
          <div key={key} className={cn(BLOCK_CLASS, "h-[250px] rounded-2xl")} />
        ))}
      </div>
    ) : (
      <div className="ui-glass overflow-hidden rounded-2xl border border-zinc-200 bg-white/40 dark:border-th-high/50 dark:bg-th-raised/90">
        <div className="h-10" />
        {ITEMS.map((key) => (
          <div
            key={key}
            className="flex h-[52px] items-center gap-2.5 border-t border-zinc-200 px-3 dark:border-th-high/60"
          >
            <div className={cn(BLOCK_CLASS, "size-9 shrink-0 rounded-xl")} />
            <div className={cn(BLOCK_CLASS, "h-4 w-2/5 rounded-md")} />
          </div>
        ))}
      </div>
    )}
  </div>
);
