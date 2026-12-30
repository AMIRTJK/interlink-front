import type { ReactNode } from "react";
import { cn } from "@shared/lib";
import { LINE, MUTED, TEXT } from "../common/classes";

interface IProps {
  title: string;
  hint: string;
  isEmpty: boolean;
  isWide?: boolean;
  children: ReactNode;
}

export const ChartCard = ({ title, hint, isEmpty, isWide, children }: IProps) => (
  <section
    aria-label={title}
    className={cn(
      "ui-glass-soft flex min-w-0 flex-col rounded-3xl border bg-white p-4 shadow-xs dark:bg-th-raised sm:p-5",
      LINE,
      isWide && "lg:col-span-2",
    )}
  >
    <h3 className={cn("text-sm font-semibold", TEXT)}>{title}</h3>
    <p className={cn("mt-0.5 text-xs", MUTED)}>{hint}</p>
    <div className="mt-4 min-w-0 flex-1">
      {isEmpty ? (
        <p className={cn("grid h-56 place-items-center text-sm", MUTED)}>Нет данных за этот год</p>
      ) : (
        children
      )}
    </div>
  </section>
);
