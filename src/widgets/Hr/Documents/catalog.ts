import type { TDocumentFormat } from "./model";

export const DOCUMENT_CATEGORIES = [
  { id: "labor", label: "Трудовые" },
  { id: "applications", label: "Заявления" },
  { id: "agreements", label: "Соглашения" },
  { id: "policies", label: "Политики" },
  { id: "acknowledgements", label: "Ознакомления" },
  { id: "liability", label: "Материальная ответственность" },
  { id: "personal", label: "Личные документы" },
  { id: "other", label: "Другие" },
] as const;

export type TDocumentCategoryId = (typeof DOCUMENT_CATEGORIES)[number]["id"];

export interface IDocumentType {
  id: string;
  name: string;
  description: string;
  categoryId: TDocumentCategoryId;
  format: TDocumentFormat;
  isRequired: boolean;
}

const defineType = (
  id: string,
  categoryId: TDocumentCategoryId,
  name: string,
  description: string,
  isRequired = false,
): IDocumentType => ({
  id,
  categoryId,
  name,
  description,
  isRequired,
  format: categoryId === "personal" ? "files" : "a4",
});

/** Первоначальный каталог из ТЗ; виды из справочника настроек добавляет `useDocumentCatalog`. */
export const BASE_DOCUMENT_TYPES = [
  defineType("employment-contract", "labor", "Трудовой договор", "Условия работы, обязанности и трудовые отношения.", true),
  defineType("job-description", "labor", "Должностная инструкция", "Функции сотрудника, полномочия и ответственность."),
  defineType("hire-application", "applications", "Заявление о приёме на работу", "Просьба принять на должность."),
  defineType("vacation-application", "applications", "Заявление на отпуск", "Просьба предоставить отпуск."),
  defineType("transfer-application", "applications", "Заявление о переводе", "Просьба перевести на другую должность или в другой отдел."),
  defineType("personal-data-consent", "agreements", "Согласие на обработку персональных данных", "Согласие сотрудника на обработку его личных данных.", true),
  defineType("additional-agreement", "agreements", "Дополнительное соглашение к трудовому договору", "Изменение условий действующего договора."),
  defineType("non-disclosure", "agreements", "Соглашение о неразглашении", "Обязательство хранить конфиденциальные сведения."),
  defineType("ethics-code", "policies", "Кодекс корпоративной этики", "Принципы общения и профессионального поведения."),
  defineType("information-security", "policies", "Политика информационной безопасности", "Правила безопасной работы с информацией организации."),
  defineType("it-usage", "policies", "Политика использования компьютеров, интернета и электронной почты", "Правила работы с техникой и сетью организации."),
  defineType("data-protection", "policies", "Политика защиты персональных данных", "Порядок хранения и защиты личных сведений."),
  defineType("labor-rules-acknowledgement", "acknowledgements", "Лист ознакомления с правилами внутреннего трудового распорядка", "Подтверждение ознакомления с правилами организации.", true),
  defineType("safety-acknowledgement", "acknowledgements", "Лист ознакомления с охраной труда", "Подтверждение инструктажа по безопасности."),
  defineType("liability-contract", "liability", "Договор о материальной ответственности", "Ответственность за вверенное имущество."),
  defineType("property-transfer-act", "liability", "Акт приёма-передачи имущества", "Передача техники и имущества сотруднику."),
  defineType("passport-copy", "personal", "Копия паспорта", "Скан или фотография страниц паспорта.", true),
  defineType("education", "personal", "Документ об образовании", "Диплом, аттестат или сертификат."),
  defineType("tax-id", "personal", "ИНН", "Свидетельство о постановке на налоговый учёт."),
  defineType("medical-certificate", "personal", "Медицинская справка", "Справка о состоянии здоровья."),
  defineType("military-record", "personal", "Документ воинского учёта", "Военный билет или приписное свидетельство."),
  defineType("family-certificate", "personal", "Свидетельство о браке или рождении детей", "Свидетельства о семейном положении."),
];

export const categoryLabel = (id: string) =>
  DOCUMENT_CATEGORIES.find((category) => category.id === id)?.label ?? "Другие";
