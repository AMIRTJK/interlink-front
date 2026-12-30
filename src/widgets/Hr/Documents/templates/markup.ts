import { F } from "./fields";

export interface ISection {
  title: string;
  items: string[];
}

/** Пропуск, который заполняют в редакторе или от руки. */
export const BLANK = "_".repeat(20);
export const DATE_BLANK = "___.___.________";

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => HTML_ENTITIES[char] ?? char);

export const EMPTY_LINE = "<p><br></p>";

export const title = (text: string) => `<h1 style="text-align: center">${text}</h1>`;
export const heading = (text: string) => `<h2>${text}</h2>`;
export const line = (text: string) => `<p>${text}</p>`;
export const paragraph = (text: string) => `<p style="text-align: justify">${text}</p>`;
const centered = (text: string) => `<p style="text-align: center">${text}</p>`;
export const toRight = (text: string) => `<p style="text-align: right">${text}</p>`;
/** Строка «Название: значение». */
export const field = (label: string, value: string) => line(`<strong>${label}:</strong> ${value}`);

const toItems = (items: string[]) => items.map((item) => `<li>${item}</li>`).join("");
export const bullets = (items: string[]) => `<ul>${toItems(items)}</ul>`;
export const numbered = (items: string[]) => `<ol>${toItems(items)}</ol>`;

/** Разделы с пунктами 1.1, 1.2: номера стоят в тексте, чтобы на них можно было сослаться. */
export const sections = (list: ISection[]) =>
  list
    .map(
      ({ title: name, items }, index) =>
        heading(`${index + 1}. ${name}`) +
        items.map((item, order) => paragraph(`${index + 1}.${order + 1}. ${item}`)).join(""),
    )
    .join("");

export const NUMBER_AND_DATE = centered(`№ ${F.number} от ${F.today}`);

const signature = (label: string, name: string) =>
  line(`${label}: ${BLANK} / ${name}`) + line(`Дата: ${DATE_BLANK}`);

export const EMPLOYEE_SIGNATURE = signature("Работник", F.shortName);
export const HEAD_SIGNATURE = signature(F.headPosition, F.headShort);

/** Подписи обеих сторон договора. */
export const PARTIES_SIGNATURES =
  heading("Подписи сторон") +
  line("<strong>Работодатель</strong>") +
  HEAD_SIGNATURE +
  EMPTY_LINE +
  line("<strong>Работник</strong>") +
  EMPLOYEE_SIGNATURE;

/** Реквизиты сторон договора. */
export const PARTIES_DETAILS =
  heading("Реквизиты сторон") +
  field("Работодатель", F.organization) +
  line(`ИНН: ${F.organizationInn}`) +
  line(`Адрес: ${F.organizationAddress}`) +
  line(`Телефон: ${F.organizationPhone}`) +
  line(`Электронная почта: ${F.organizationEmail}`) +
  EMPTY_LINE +
  field("Работник", F.fullName) +
  line(`Паспорт: ${F.passport}`) +
  line(`ИНН: ${F.inn}`) +
  line(`Адрес: ${F.address}`);

/** Кто заключает договор. Имена — отдельными строками, чтобы их не склонять. */
export const PARTIES =
  field("Работодатель", F.organization) +
  field("Представитель работодателя", `${F.headPosition}, ${F.head}`) +
  field("Работник", F.fullName);
