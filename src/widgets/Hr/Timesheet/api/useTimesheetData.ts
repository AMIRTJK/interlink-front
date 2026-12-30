import { useQueries } from "@tanstack/react-query";
import { _axios, ApiRoutes } from "@shared/api";
import type { IApiResponse } from "@shared/lib";
import { useHrOrganization } from "../../Staffing/useHrOrganization";
import { DEFAULT_CALENDAR } from "../calendar";
import { getUnitSheetId, parseMonth } from "../lib";
import { withEntries } from "../marks";
import type {
  ISheetEvent,
  ISignature,
  ITimesheetEntry,
  ITimesheetItem,
  ITimesheetRow,
  TResponseEntry,
} from "../model";

interface ITimesheetResponse {
  items?: ITimesheetItem[];
}

const TIMESHEET_STALE_TIME = 5 * 60 * 1000;

// Маршрута подписей и истории в API нет.
const NO_SIGNATURES: ISignature[] = [];
const NO_EVENTS: ISheetEvent[] = [];

const isFilled = (entry: TResponseEntry): entry is ITimesheetEntry => entry.status !== "empty";

// Время без секунд: в таком виде его ждёт сохранение.
const toEntry = (entry: ITimesheetEntry): ITimesheetEntry => ({
  ...entry,
  work_date: entry.work_date.slice(0, 10),
  check_in_time: entry.check_in_time?.slice(0, 5) ?? null,
  check_out_time: entry.check_out_time?.slice(0, 5) ?? null,
});

const toRows = (items: ITimesheetItem[], monthKey: string): ITimesheetRow[] => {
  const date = parseMonth(monthKey);
  if (!date) return [];
  return items
    .map(({ employee, entries = [] }) => {
      const department = employee.departments?.[0];
      return withEntries(
        {
          id: String(employee.id),
          sheetId: getUnitSheetId(department?.id ?? 0),
          employeeId: employee.id,
          fullName: employee.full_name,
          position: employee.position ?? "",
          section: department?.name ?? "",
        },
        new Map(entries.filter(isFilled).map(toEntry).map((entry) => [entry.work_date, entry])),
        date.year,
        date.month,
      );
    })
    .sort((a, b) => a.section.localeCompare(b.section, "ru"));
};

/**
 * Табели за месяцы «ГГГГ-ММ». Сервер отдаёт только один месяц за раз, поэтому год —
 * это запрос на каждый месяц; ключ — как у `useGetQuery`, чтобы экраны делили кэш.
 */
export const useTimesheetData = (months: string[]) => {
  const organization = useHrOrganization();
  const { organizationId } = organization;

  const results = useQueries({
    queries: months.map((month) => {
      const params = { month, ...(organizationId ? { organization_id: organizationId } : {}) };
      return {
        queryKey: [ApiRoutes.GET_TIMESHEET, params, true],
        queryFn: async () => {
          const response = await _axios.get<IApiResponse<ITimesheetResponse>>(
            ApiRoutes.GET_TIMESHEET,
            { params },
          );
          return response.data;
        },
        staleTime: TIMESHEET_STALE_TIME,
        refetchOnWindowFocus: false,
        enabled: organization.isReady,
      };
    }),
  });

  return {
    rowsByMonth: new Map(
      months.map((month, index) => [month, toRows(results[index]?.data?.data?.items ?? [], month)]),
    ) as ReadonlyMap<string, ITimesheetRow[]>,
    signatures: NO_SIGNATURES,
    events: NO_EVENTS,
    calendar: DEFAULT_CALENDAR,
    organization,
    // Пока организация не выбрана, запросы стоят: загрузкой это не считаем.
    isLoading:
      organization.isUserLoading ||
      (organization.isReady && results.some((result) => result.isLoading)),
    isError: results.some((result) => result.isError && !result.data),
    refetch: () => results.forEach((result) => void result.refetch()),
  };
};

export type TTimesheetData = ReturnType<typeof useTimesheetData>;
