import type { IEmployee } from "../../model";
import { TENURE_RANGES } from "../../filters";
import type { ICardData, IChartPoint, TSalaryMode } from "../model";
import type { ITimesheetTotals } from "../demoData";
import {
  averageSalary,
  countAges,
  countDepartments,
  countGenders,
  countHireYears,
  countPositions,
  countStatuses,
  countYears,
  getSalaries,
  timesheetPoints,
  withSalaryIn,
} from "./aggregates";
import { sumValues } from "./chart";
import { currencySymbol, formatFull, formatShort, monthTitle } from "./format";

interface ICountCard
  extends Pick<ICardData, "key" | "title" | "subtitle" | "emptyText" | "isDemo"> {
  points: IChartPoint[];
  footerLabel?: string;
  caption?: string;
}

const countCard = ({
  points,
  footerLabel = "Всего сотрудников",
  caption = "сотрудников",
  ...card
}: ICountCard): ICardData => {
  const total = formatFull(sumValues(points), "count");
  return {
    ...card,
    points,
    unit: "count",
    hasShare: true,
    center: { value: total, caption },
    footer: { label: footerLabel, value: total },
  };
};

const SALARY_SUBTITLES: Record<TSalaryMode, string> = {
  top: "10 наибольших окладов",
  bottom: "10 наименьших окладов",
  all: "Все известные оклады",
  departments: "Средний оклад по подразделениям",
};

const salaryCard = (
  employees: IEmployee[],
  mode: TSalaryMode,
  currency: string,
): ICardData => {
  const paid = withSalaryIn(employees, currency);
  const points = getSalaries(paid, mode);
  const average = averageSalary(paid);
  const symbol = currencySymbol(currency);
  const isByDepartment = mode === "departments";
  return {
    key: "salary",
    title: "Оклад по сотрудникам",
    subtitle: `${SALARY_SUBTITLES[mode]} · ${symbol}`,
    points,
    unit: { currency },
    hasShare: false,
    center: { value: formatShort(average), caption: `средний, ${symbol}` },
    footer: isByDepartment
      ? { label: "Средний оклад", value: formatFull(average, { currency }) }
      : { label: "Показано окладов", value: `${points.length} из ${paid.length} · ${symbol}` },
    emptyText: "Оклады у выбранных сотрудников не указаны",
  };
};

interface ICardsInput {
  employees: IEmployee[];
  hireDates: string[];
  isHireDemo: boolean;
  timesheet: ITimesheetTotals;
  salaryMode: TSalaryMode;
  salaryCurrency: string;
}

export const buildCards = ({
  employees,
  hireDates,
  isHireDemo,
  timesheet,
  salaryMode,
  salaryCurrency,
}: ICardsInput): ICardData[] => [
  countCard({
    key: "statuses",
    title: "Статусы",
    subtitle: "Кто работает, в отпуске, в командировке, на удалёнке или испытательном сроке",
    points: countStatuses(employees),
    emptyText: "Нет данных о статусах",
  }),
  countCard({
    key: "departments",
    title: "Подразделения",
    subtitle: "Численность по основному подразделению",
    points: countDepartments(employees),
    emptyText: "Нет данных о подразделениях",
  }),
  countCard({
    key: "positions",
    title: "Должности",
    subtitle: "Сколько человек на каждой должности",
    points: countPositions(employees),
    emptyText: "Нет данных о должностях",
  }),
  salaryCard(employees, salaryMode, salaryCurrency),
  countCard({
    key: "gender",
    title: "Пол",
    subtitle: "Состав команды",
    points: countGenders(employees),
    emptyText: "Нет данных о поле сотрудников",
  }),
  countCard({
    key: "age",
    title: "Возраст",
    subtitle: "Возрастные группы",
    points: countAges(employees),
    footerLabel: "Всего с датой рождения",
    emptyText: "Даты рождения у выбранных сотрудников не указаны",
  }),
  countCard({
    key: "hires",
    title: "Приём по годам",
    subtitle: "В каком году пришли нынешние сотрудники",
    points: countHireYears(hireDates),
    footerLabel: "Всего принято",
    caption: "принято",
    emptyText: "Даты приёма у выбранных сотрудников не указаны",
    isDemo: isHireDemo,
  }),
  countCard({
    key: "tenure",
    title: "Стаж в организации",
    subtitle: "Сколько лет сотрудники работают в компании",
    points: countYears(hireDates, TENURE_RANGES),
    emptyText: "Даты приёма у выбранных сотрудников не указаны",
    isDemo: isHireDemo,
  }),
  countCard({
    key: "timesheet",
    title: `Табель · ${monthTitle()}`,
    subtitle: "Отмеченные дни по видам",
    points: timesheetPoints(timesheet),
    footerLabel: "Всего отмеченных дней",
    caption: "дней",
    emptyText: "В этом месяце ещё нет отмеченных дней",
    isDemo: true,
  }),
];
