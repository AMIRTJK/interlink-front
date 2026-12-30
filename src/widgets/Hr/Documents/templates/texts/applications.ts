import { F } from "../fields";
import {
  BLANK,
  DATE_BLANK,
  EMPTY_LINE,
  field,
  heading,
  line,
  NUMBER_AND_DATE,
  paragraph,
  title,
  toRight,
} from "../markup";

const ADDRESSEE =
  toRight(`<strong>Кому:</strong> ${F.headPosition}, ${F.head}`) +
  toRight(F.organization) +
  toRight(`<strong>От кого:</strong> ${F.fullName}`);

const POSITION = toRight(`${F.position}, ${F.department}`);

const APPLICANT_SIGNATURE = EMPTY_LINE + line(`Дата: ${F.today}`) + line(`Подпись: ${BLANK} / ${F.shortName}`);

const AGREEMENT =
  heading("Согласование") +
  line(`Непосредственный руководитель: ${F.supervisor}`) +
  line(`Решение: ${BLANK}`) +
  line(`Подпись: ${BLANK}`) +
  line(`Дата: ${DATE_BLANK}`);

export const APPLICATION_TEXTS = {
  "hire-application":
    ADDRESSEE +
    toRight(`Адрес: ${F.address}`) +
    toRight(`Паспорт: ${F.passport}`) +
    title("Заявление о приёме на работу") +
    NUMBER_AND_DATE +
    paragraph("Прошу принять меня на работу на следующих условиях:") +
    field("Организация", F.organization) +
    field("Должность", F.position) +
    field("Подразделение", F.department) +
    field("Дата начала работы", F.hireDate) +
    paragraph("Достоверность предоставленных мною сведений и документов подтверждаю. Об их изменении обязуюсь сообщать своевременно.") +
    APPLICANT_SIGNATURE,

  "vacation-application":
    ADDRESSEE +
    POSITION +
    title("Заявление на отпуск") +
    NUMBER_AND_DATE +
    paragraph("Прошу предоставить мне отпуск:") +
    field("Вид отпуска", `${BLANK} (ежегодный оплачиваемый, без сохранения заработной платы, иной)`) +
    field("Первый день отпуска", DATE_BLANK) +
    field("Последний день отпуска", DATE_BLANK) +
    field("Количество календарных дней", BLANK) +
    field("Основание или причина (если требуется)", BLANK) +
    field("На время отпуска обязанности исполняет", BLANK) +
    APPLICANT_SIGNATURE +
    AGREEMENT,

  "transfer-application":
    ADDRESSEE +
    POSITION +
    title("Заявление о переводе") +
    NUMBER_AND_DATE +
    paragraph("Прошу перевести меня на другую работу внутри организации.") +
    heading("Текущее место работы") +
    line(`Должность: ${F.position}`) +
    line(`Подразделение: ${F.department}`) +
    heading("Желаемое место работы") +
    line(`Должность: ${BLANK}`) +
    line(`Подразделение: ${BLANK}`) +
    line(`Дата перевода: ${DATE_BLANK}`) +
    line(`Перевод: ${BLANK} (постоянный или временный до указанной даты)`) +
    line(`Причина перевода: ${BLANK}`) +
    paragraph("С изменением трудовых обязанностей и условий работы согласен(на) при условии подписания дополнительного соглашения к трудовому договору.") +
    APPLICANT_SIGNATURE +
    AGREEMENT,
};
