import { memo } from "react";
import { EmptyState, If, Loader } from "@shared/ui";

interface IProps {
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  emptyTitle: string;
  emptyDescription: string;
  onRetry: () => void;
}

/**
 * Три состояния списка детализации: загрузка, ошибка с повтором и пустой
 * результат. Вынесено отдельно, чтобы списки задач и событий вели себя одинаково.
 */
export const DetailsStates = memo(
  ({
    isLoading,
    isError,
    isEmpty,
    emptyTitle,
    emptyDescription,
    onRetry,
  }: IProps) => (
    <>
      <If is={isLoading}>
        <Loader minHeight={220} />
      </If>

      <If is={!isLoading && isError}>
        <EmptyState
          title="Не удалось загрузить список"
          description="Проверьте подключение и попробуйте ещё раз."
          actionText="Повторить"
          onAction={onRetry}
        />
      </If>

      <If is={!isLoading && !isError && isEmpty}>
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </If>
    </>
  ),
);
