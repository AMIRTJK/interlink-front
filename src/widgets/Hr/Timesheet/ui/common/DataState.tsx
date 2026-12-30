import type { ReactNode } from "react";
import { Button } from "antd";
import { cn } from "@shared/lib";
import { Loader } from "@shared/ui";
import type { TTimesheetData } from "../../api/useTimesheetData";
import { MUTED, SURFACE, TEXT } from "./classes";

/** Загрузка и ошибка табеля; содержимое — только когда данные есть. */
export const DataState = ({ data, children }: { data: TTimesheetData; children: ReactNode }) => {
  if (data.isLoading) return <Loader />;
  if (!data.isError) return children;
  return (
    <div className={cn(SURFACE, "mt-6 rounded-3xl px-6 py-16 text-center")}>
      <p className={cn("text-base font-semibold", TEXT)}>Не удалось загрузить табель</p>
      <p className={cn("mb-4 mt-1 text-sm", MUTED)}>Проверьте соединение и повторите попытку.</p>
      <Button onClick={data.refetch}>Повторить</Button>
    </div>
  );
};
