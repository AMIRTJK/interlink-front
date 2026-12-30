import type { ReactNode } from "react";
import { EmptyState } from "@shared/ui";

interface IProps {
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  onRetry: () => void;
  errorTitle: string;
  emptyTitle: string;
  emptyDescription: string;
  /** Элементы `<li>`. */
  children: ReactNode;
}

const SKELETON_ROWS = ["w-2/5", "w-1/2", "w-1/3"];

/** Список вкладки с состояниями загрузки, ошибки и пустоты. */
export const TabList = ({
  isLoading,
  isError,
  isEmpty,
  onRetry,
  errorTitle,
  emptyTitle,
  emptyDescription,
  children,
}: IProps) => {
  if (isLoading) {
    return (
      <div role="status" aria-label="Загрузка" className="space-y-4 py-2">
        {SKELETON_ROWS.map((width) => (
          <div key={width} className="animate-pulse space-y-2 motion-reduce:animate-none">
            <div className={`h-4 rounded-md bg-slate-500/15 ${width}`} />
            <div className="h-3 w-1/4 rounded-md bg-slate-500/10" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title={errorTitle}
        description="Проверьте соединение и попробуйте ещё раз."
        actionText="Повторить"
        onAction={onRetry}
      />
    );
  }

  if (isEmpty) return <EmptyState title={emptyTitle} description={emptyDescription} />;

  return <ul className="divide-y divide-zinc-200 dark:divide-th-high/60">{children}</ul>;
};
