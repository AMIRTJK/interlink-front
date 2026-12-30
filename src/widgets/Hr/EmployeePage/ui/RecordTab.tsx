import type { TEmployeeTab } from "../model";
import { DocumentsTab } from "./DocumentsTab";
import { HistoryTab } from "./HistoryTab";
import { OrdersTab } from "./OrdersTab";
import { TimesheetTab } from "./TimesheetTab";

interface IProps {
  tab: Exclude<TEmployeeTab, "info">;
  employeeId: number;
}

/** Разделы карточки, общие для страницы сотрудника и быстрого просмотра. */
export const RecordTab = ({ tab, employeeId }: IProps) => {
  switch (tab) {
    case "documents":
      return <DocumentsTab employeeId={employeeId} />;
    case "orders":
      return <OrdersTab employeeId={employeeId} />;
    case "timesheet":
      return <TimesheetTab employeeId={employeeId} />;
    case "history":
      return <HistoryTab />;
  }
};
