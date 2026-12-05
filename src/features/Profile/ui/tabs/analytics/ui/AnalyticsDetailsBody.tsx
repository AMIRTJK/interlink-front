import { memo } from "react";
import { TAnalyticsDetailsTarget } from "../detailsModel";
import { AnalyticsTasksList } from "./AnalyticsTasksList";
import { AnalyticsEventsList } from "./AnalyticsEventsList";
import { AnalyticsTaskDetailsCard } from "./AnalyticsTaskDetailsCard";
import { AnalyticsEventDetailsCard } from "./AnalyticsEventDetailsCard";

interface IProps {
  target: TAnalyticsDetailsTarget | null;
  page: number;
  openedId: number | null;
  onPageChange: (page: number) => void;
  onOpenItem: (id: number) => void;
}

/** Выбор содержимого детализации: список или карточка открытого элемента. */
export const AnalyticsDetailsBody = memo(
  ({ target, page, openedId, onPageChange, onOpenItem }: IProps) => {
    if (!target) return null;

    if (openedId !== null) {
      return target.kind === "tasks" ? (
        <AnalyticsTaskDetailsCard taskId={openedId} />
      ) : (
        <AnalyticsEventDetailsCard eventId={openedId} />
      );
    }

    if (target.kind === "tasks") {
      return (
        <AnalyticsTasksList
          target={target}
          page={page}
          onPageChange={onPageChange}
          onOpenTask={onOpenItem}
        />
      );
    }

    return (
      <AnalyticsEventsList
        target={target}
        page={page}
        onPageChange={onPageChange}
        onOpenEvent={onOpenItem}
      />
    );
  },
);
