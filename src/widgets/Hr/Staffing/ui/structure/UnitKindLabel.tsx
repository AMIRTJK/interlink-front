import { cn } from "@shared/lib";
import { UNIT_KIND_LABELS, type TUnitKind } from "./model";

export const UnitKindLabel = ({ kind, className }: { kind: TUnitKind; className?: string }) => (
  <span
    data-kind={kind}
    className={cn(
      "org-kind inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em]",
      className,
    )}
  >
    <span className="org-kind-dot size-2 shrink-0 rounded-full" />
    {UNIT_KIND_LABELS[kind]}
  </span>
);
