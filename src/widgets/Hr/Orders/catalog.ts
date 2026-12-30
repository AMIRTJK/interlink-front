export const ORDER_TONES = ["blue", "violet", "emerald", "amber", "rose", "slate"] as const;
export type TOrderTone = (typeof ORDER_TONES)[number];

export interface IOrderType {
  id: string;
  /** «Перевод» — в списках и фильтрах. */
  name: string;
  /** «О переводе на другую работу» — название приказа по умолчанию. */
  title: string;
  tone: TOrderTone;
  /** Как этот вид называется у приказов с сервера. */
  aliases: readonly string[];
}

/** Виды из ТЗ; добавленные в «Настройки HR» → «Справочники» даёт `useOrderTypes`. */
export const BASE_ORDER_TYPES: readonly IOrderType[] = [
  { id: "hire", name: "Приём на работу", title: "О приёме на работу", tone: "blue", aliases: ["Приказ о приёме на работу", "Приём"] },
  { id: "transfer", name: "Перевод", title: "О переводе на другую работу", tone: "violet", aliases: ["Приказ о переводе"] },
  { id: "vacation", name: "Отпуск", title: "О предоставлении отпуска", tone: "emerald", aliases: ["Приказ об отпуске"] },
  { id: "bonus", name: "Премирование", title: "О премировании", tone: "blue", aliases: ["Приказ о поощрении", "Поощрение"] },
  { id: "dismissal", name: "Увольнение", title: "О прекращении трудового договора", tone: "rose", aliases: ["Приказ об увольнении"] },
  { id: "business-trip", name: "Командировка", title: "О направлении в командировку", tone: "amber", aliases: ["Приказ о командировке"] },
  { id: "combination", name: "Совмещение", title: "О совмещении должностей", tone: "violet", aliases: ["Приказ о совмещении"] },
  { id: "disciplinary", name: "Дисциплинарное взыскание", title: "О применении дисциплинарного взыскания", tone: "rose", aliases: ["Дисциплинарный приказ"] },
];

export const toTypeKey = (name?: string | null) =>
  (name ?? "").trim().toLowerCase().replaceAll("ё", "е");

/** Вид по названию или по тому, как его называет сервер. */
export const findOrderType = (types: readonly IOrderType[], name?: string | null) => {
  const key = toTypeKey(name);
  return types.find((type) => [type.name, ...type.aliases].some((item) => toTypeKey(item) === key));
};
