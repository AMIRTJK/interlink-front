import {
  BLANK,
  DATE_BLANK,
  EMPTY_LINE,
  field,
  line,
  paragraph,
  title,
} from "../../Documents/templates/markup";
import { O } from "./fields";

const centered = (text: string) => `<p style="text-align: center">${text}</p>`;

/** Номера стоят в тексте, чтобы на пункты приказа можно было сослаться. */
const toClauses = (items: string[]) =>
  items.map((item, index) => paragraph(`${index + 1}. ${item}`)).join("");

const HEADER =
  centered(`<strong>${O.organization}</strong>`) +
  title("ПРИКАЗ") +
  centered(`№ ${O.number} от ${O.orderDate}`) +
  `<h2 style="text-align: center">${O.title}</h2>`;

/** Отдельными строками, чтобы не склонять ФИО и должность. */
const EMPLOYEE =
  field("Работник", O.fullName) +
  field("Подразделение", O.department) +
  field("Должность", O.position);

const FOOTER =
  EMPTY_LINE +
  field("Основание", O.basis) +
  EMPTY_LINE +
  line(`${O.headPosition}: ${BLANK} / ${O.headShort}`) +
  EMPTY_LINE +
  line(`С приказом ознакомлен(а): ${BLANK} / ${O.shortName}`) +
  line(`Дата ознакомления: ${DATE_BLANK}`);

interface IOrderText {
  /** Обстоятельства, из-за которых издан приказ. */
  preamble?: string;
  items: string[];
}

export const orderSheet = ({ preamble = "", items }: IOrderText) =>
  HEADER + EMPLOYEE + EMPTY_LINE + preamble + line("<strong>ПРИКАЗЫВАЮ:</strong>") + toClauses(items) + FOOTER;

/** Последние пункты, общие для всех видов из каталога. */
export const CLOSING_ITEMS = [
  "Кадровой службе ознакомить работника с настоящим приказом под подпись.",
  `Контроль за исполнением приказа возлагается на: ${BLANK} (должность, ФИО).`,
];
