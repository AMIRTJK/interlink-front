import { useState } from "react";
import { Button } from "antd";
import { COMMON_TEXTS } from "@shared/config";
import { cn } from "@shared/lib";
import { FormDialog, FormSelect } from "../../../Form";
import type { TTimesheetData } from "../../api/useTimesheetData";
import { useUnitOptions } from "../../api/useUnitOptions";
import { showNotReady } from "../../lib";
import type { ITimesheet } from "../../model";
import { MUTED, TEXT } from "../common/classes";

interface IProps {
  sheets: readonly ITimesheet[];
  organization: TTimesheetData["organization"];
  onClose: () => void;
}

export const AddUnitModal = ({ sheets, organization, onClose }: IProps) => {
  const [unitId, setUnitId] = useState<string>();
  const { options, isLoading, isError } = useUnitOptions(sheets, organization);

  return (
    <FormDialog
      title="Новый табель подразделения"
      description="Выберите управление, отдел или сектор. Добавим его сотрудников и сотрудников дочерних подразделений, ещё не включённых в табели этого месяца. Отметки будут пустыми."
      onClose={onClose}
    >
      <div className={cn("grid gap-4", TEXT)}>
        <FormSelect
          className="h-9!"
          aria-label="Подразделение для нового табеля"
          placeholder="Выберите подразделение"
          value={unitId}
          options={options}
          onChange={setUnitId}
        />
        {isLoading && <p role="status">Загружаем подразделения…</p>}
        {isError && <p role="alert">Не удалось загрузить структуру организации.</p>}
        {!isLoading && !isError && options.length === 0 && (
          <p className={cn("text-sm", MUTED)}>
            Для всех подразделений уже созданы табели. Новое подразделение можно добавить в
            «Штатном расписании».
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="text" onClick={onClose}>
            {COMMON_TEXTS.cancel}
          </Button>
          <Button
            type="primary"
            disabled={!unitId || isError}
            onClick={() => showNotReady("Создание табеля подразделения")}
          >
            Создать табель
          </Button>
        </div>
      </div>
    </FormDialog>
  );
};
