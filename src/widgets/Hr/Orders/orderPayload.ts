import type { ICreateOrderDTO } from "@entities/hr";

/** Формат даты, в котором приказ уходит на сервер и хранится в форме. */
export const ORDER_DATE_FORMAT = "YYYY-MM-DD";

export interface IOrderFormValues {
  organizationId: number | null;
  employeeId: number | null;
  executorId: number | null;
  type: string;
  number: string;
  date: string;
  basis: string;
  points: string[];
  ministerName: string;
  ministerSigned: boolean;
  executorSigned: boolean;
  status: string;
}

type TOrderPayloadResult =
  | { payload: ICreateOrderDTO; error: null }
  | { payload: null; error: string };

/** ДД.ММ.ГГГГ или ISO (в том числе со временем) → ГГГГ-ММ-ДД; остальное → "". */
export const toIsoDate = (value?: string | null): string => {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const match = value.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : "";
};

/** Проверяет обязательные поля и собирает тело создания приказа. */
export const buildOrderPayload = (values: IOrderFormValues): TOrderPayloadResult => {
  const { organizationId, employeeId, executorId } = values;
  const orderDate = toIsoDate(values.date);

  if (!organizationId) return { payload: null, error: "Выберите организацию" };
  if (!values.type) return { payload: null, error: "Выберите тип приказа" };
  if (!orderDate) return { payload: null, error: "Укажите дату приказа" };
  if (!employeeId) return { payload: null, error: "Выберите сотрудника" };
  if (!executorId) return { payload: null, error: "Выберите исполнителя" };

  return {
    error: null,
    payload: {
      organization_id: organizationId,
      employee_id: employeeId,
      executor_id: executorId,
      type: values.type,
      number: values.number,
      order_date: orderDate,
      basis: values.basis,
      points: values.points.filter((point) => point.trim() !== ""),
      minister_name: values.ministerName,
      minister_signed: values.ministerSigned,
      executor_signed: values.executorSigned,
      status:
        values.ministerSigned && values.status === "draft" ? "signed" : values.status,
    },
  };
};

/**
 * Поля приказа вместе с файлами для multipart. Флаги — 1/0: в форме всё
 * становится строкой, а правило `boolean` в Laravel строку "true" не принимает.
 */
export const toOrderMultipartFields = (payload: ICreateOrderDTO, files: File[]) => ({
  ...payload,
  minister_signed: payload.minister_signed ? 1 : 0,
  executor_signed: payload.executor_signed ? 1 : 0,
  attachments: files,
});
