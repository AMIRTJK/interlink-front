import { useUrlState } from "@shared/lib";
import { useTimesheetData } from "../api/useTimesheetData";
import { getPeriod } from "../lib";
import { DataState } from "./common/DataState";
import { PeriodWorkspace } from "./period/PeriodWorkspace";
import { SheetWorkspace } from "./sheet/SheetWorkspace";

interface IProps {
  year: number;
  month: number;
  monthKey: string;
  onBack: () => void;
}

const URL_DEFAULTS = { sheet: "" };

export const MonthScreen = ({ year, month, monthKey, onBack }: IProps) => {
  const [urlState, setUrlState] = useUrlState(URL_DEFAULTS);
  const data = useTimesheetData([monthKey]);
  const rows = data.rowsByMonth.get(monthKey) ?? [];
  const period = getPeriod(rows, year, month);
  const openSheet = (sheet: string) => setUrlState({ sheet });
  const sheet = [period.summary, ...period.units].find((item) => item.id === urlState.sheet);

  return (
    <DataState data={data}>
      {sheet ? (
        <SheetWorkspace
          key={`${data.organization.organizationId}-${monthKey}-${sheet.id}`}
          data={data}
          rows={rows}
          period={period}
          sheet={sheet}
          onBack={() => openSheet("")}
          onOpenSheet={openSheet}
        />
      ) : (
        <PeriodWorkspace
          period={period}
          organization={data.organization}
          onBack={onBack}
          onOpenSheet={openSheet}
        />
      )}
    </DataState>
  );
};
