import type { ReactNode } from "react";

/** Пилюля с родственными командами. */
export const ToolbarGroup = ({ label, children }: { label: string; children: ReactNode }) => (
  <div
    role="group"
    aria-label={label}
    className="ui-glass-soft flex min-w-0 flex-wrap items-center gap-0.5 rounded-[18px] border border-zinc-200 p-px dark:border-th-high"
  >
    {children}
  </div>
);
