import dayjs, { type Dayjs } from "dayjs";
import type { IDocumentItem } from "../../Documents/model";
import type { IEmployee } from "../model";
import {
  HORIZON_DAYS,
  type IAttentionItem,
  PROBATION_MONTHS,
  SOON_DAYS,
  type TAttention,
  type TAttentionKind,
  type TUrgency,
} from "./model";

const PROBATION_STATUS = "probation";
/** Отсекает опечатки вида «0201»: иначе вышло бы «1825 лет в компании». */
const MIN_YEAR = 1900;

const PLURAL_RULES = new Intl.PluralRules("ru");
const YEAR_WORDS: Partial<Record<Intl.LDMLPluralRule, string>> = { one: "год", few: "года" };

const formatYears = (years: number) =>
  `${years} ${YEAR_WORDS[PLURAL_RULES.select(years)] ?? "лет"}`;

const parseDay = (date: string): Dayjs | null => {
  if (!date) return null;
  const day = dayjs(date).startOf("day");
  return day.isValid() && day.year() >= MIN_YEAR ? day : null;
};

/** Та же дата в другом году; 29 февраля в невисокосный год — 28 февраля. */
const inYear = (source: Dayjs, year: number): Dayjs => {
  const month = dayjs(new Date(year, source.month(), 1));
  return month.date(Math.min(source.date(), month.daysInMonth()));
};

/** Ближайшая годовщина, начиная с сегодняшнего дня. */
const nextAnniversary = (date: string, today: Dayjs) => {
  const source = parseDay(date);
  if (!source) return null;
  const thisYear = inYear(source, today.year());
  const day = thisYear.isBefore(today) ? inYear(source, today.year() + 1) : thisYear;
  const years = day.year() - source.year();
  return years >= 1 ? { day, years } : null;
};

const describeLeft = (days: number) => (days === 0 ? "сегодня" : `через ${days} дн.`);

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const describeProbation = (days: number) => {
  if (days < 0) return `Срок вышел ${-days} дн. назад`;
  return days === 0 ? "Сегодня" : `Осталось ${days} дн.`;
};

const describeExpiry = (days: number) =>
  days < 0 ? `срок истёк ${-days} дн. назад` : `истекает ${describeLeft(days)}`;

const getUrgency = (days: number): TUrgency => {
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  return days <= SOON_DAYS ? "soon" : "normal";
};

interface IDatedItem {
  item: IAttentionItem;
  days: number;
}

const createEvent = (
  kind: TAttentionKind,
  employee: IEmployee,
  day: Dayjs,
  today: Dayjs,
  describe: (days: number) => string,
): IDatedItem => {
  const days = day.diff(today, "day");
  return {
    days,
    item: {
      key: `${kind}-${employee.id}`,
      kind,
      employee,
      description: describe(days),
      date: day.format("DD.MM.YYYY"),
      urgency: getUrgency(days),
    },
  };
};

const getEvents = (employee: IEmployee, today: Dayjs): IDatedItem[] => {
  const events: IDatedItem[] = [];

  const birthday = nextAnniversary(employee.birthDate, today);
  if (birthday) {
    events.push(
      createEvent("birthday", employee, birthday.day, today, (days) =>
        capitalize(describeLeft(days)),
      ),
    );
  }

  const work = nextAnniversary(employee.hireDate, today);
  if (work) {
    events.push(
      createEvent(
        "anniversary",
        employee,
        work.day,
        today,
        (days) => `${formatYears(work.years)} в компании · ${describeLeft(days)}`,
      ),
    );
  }

  const hired = employee.status === PROBATION_STATUS ? parseDay(employee.hireDate) : null;
  if (hired) {
    const end = hired.add(PROBATION_MONTHS, "month");
    events.push(createEvent("probation", employee, end, today, describeProbation));
  }

  return events.filter(({ days }) => days <= HORIZON_DAYS);
};

/** Сроки документов; дела архивных и неизвестных списку сотрудников пропускаем. */
const getDocumentEvents = (
  documents: IDocumentItem[],
  employees: IEmployee[],
  today: Dayjs,
): IDatedItem[] => {
  const byId = new Map(employees.map((employee) => [employee.id, employee]));
  return documents.flatMap(({ key, title, status, employeeId, expiresAt }): IDatedItem[] => {
    const employee = byId.get(employeeId);
    const end = parseDay(expiresAt ?? "");
    if (!employee || !end || status === "cancelled") return [];

    const { days, item } = createEvent(
      "document",
      employee,
      end,
      today,
      (left) => `${title} · ${describeExpiry(left)}`,
    );
    if (days > HORIZON_DAYS) return [];
    return [{ days, item: { ...item, key: `document-${key}`, documentKey: key } }];
  });
};

const getMissingFields = (employee: IEmployee, isInnKnown: boolean): string[] => {
  const { photo, raw, email, phone, personalEmail, personalPhone } = employee;
  const hasContacts = Boolean(email || phone || personalEmail || personalPhone);
  return [
    !photo && "фото",
    isInnKnown && !String(raw.inn ?? "").trim() && "ИНН",
    !hasContacts && "контакты",
  ].filter((field) => field !== false);
};

const compareName = (a: IEmployee, b: IEmployee) =>
  a.fullName.localeCompare(b.fullName, "ru") || a.id - b.id;

/** События ближайших дней, сроки документов и незаполненные профили. */
export const getAttention = (
  employees: IEmployee[],
  documents: IDocumentItem[] = [],
): TAttention => {
  const today = dayjs().startOf("day");
  // Если сервер не прислал ИНН ни у кого, это нет поля в ответе, а не пустые профили.
  const isInnKnown = employees.some(({ raw }) => raw.inn !== undefined);

  const events = [
    ...employees.flatMap((employee) => getEvents(employee, today)),
    ...getDocumentEvents(documents, employees, today),
  ]
    .sort((a, b) => a.days - b.days || compareName(a.item.employee, b.item.employee))
    .map(({ item }) => item);

  const profiles = employees
    .flatMap((employee): IAttentionItem[] => {
      const missing = getMissingFields(employee, isInnKnown);
      if (missing.length === 0) return [];
      return [
        {
          key: `profile-${employee.id}`,
          kind: "profile",
          employee,
          description: `Не заполнено: ${missing.join(", ")}`,
          date: "",
          urgency: "normal",
        },
      ];
    })
    .sort((a, b) => compareName(a.employee, b.employee));

  return { events, profiles };
};
