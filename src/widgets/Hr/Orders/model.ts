import type { IHrOrder, IHrOrderAttachment, IHrOrderEmployee } from "@entities/hr";

export type TOrderStatus = "draft" | "pending" | "signed" | "approved";

export const ORDER_STATUS_FILTERS = ["all", "draft", "pending", "signed", "approved"] as const;
export type TOrderStatusFilter = (typeof ORDER_STATUS_FILTERS)[number];

export const MINISTER_FILTERS = ["all", "signed", "unsigned"] as const;
export type TMinisterFilter = (typeof MINISTER_FILTERS)[number];

export interface IOrderRecord {
  id: number;
  organizationId: number;
  employeeId: number;
  executorId: number;
  type: string;
  number: string;
  date: string;
  orderDate: string;
  basis: string;
  points: string[];
  ministerName: string;
  ministerSigned: boolean;
  executorSigned: boolean;
  status: TOrderStatus;
  employeeName: string;
  employeePosition: string;
  employeePhoto: string | null;
  executorName: string;
  executorPosition: string;
  executorPhoto: string | null;
  attachments: IHrOrderAttachment[];
  raw: IHrOrder;
}

const STATUS_MAP: Record<string, TOrderStatus> = {
  draft: "draft",
  pending: "pending",
  signed: "signed",
  approved: "approved",
};

const buildName = (e?: IHrOrderEmployee) =>
  e?.full_name || "—";

const extractPhoto = (e?: IHrOrderEmployee): string | null =>
  e?.photo_url || e?.photo_path || e?.avatar || e?.photo || null;

export const normalizeOrder = (o: IHrOrder): IOrderRecord => ({
  id: o.id,
  organizationId: o.organization_id,
  employeeId: o.employee_id,
  executorId: o.executor_id,
  type: o.type,
  number: o.number,
  date: o.date,
  orderDate: o.order_date,
  basis: o.basis || "",
  points: o.points || [],
  ministerName: o.minister_name,
  ministerSigned: o.minister_signed,
  executorSigned: o.executor_signed,
  status: STATUS_MAP[o.status] || (o.status as TOrderStatus),
  employeeName: buildName(o.employee),
  employeePosition: o.employee?.position || "—",
  employeePhoto: extractPhoto(o.employee),
  executorName: buildName(o.executor),
  executorPosition: o.executor?.position || "—",
  executorPhoto: extractPhoto(o.executor),
  attachments: o.attachments || [],
  raw: o,
});

export const normalizeOrders = (raw: IHrOrder[]): IOrderRecord[] =>
  (Array.isArray(raw) ? raw : []).map(normalizeOrder);

export const ORDER_TYPES = [
  "Приказ по основной деятельности",
  "Приказ по личному составу",
  "Дисциплинарный приказ",
  "Приказ об отпуске",
  "Приказ о приёме на работу",
  "Приказ об увольнении",
  "Приказ о командировке",
  "Приказ о поощрении",
  "Приказ о реструктуризации",
] as const;

export const ORDER_STATUS_LABELS: Record<TOrderStatus, string> = {
  draft: "Черновик",
  pending: "На подписании",
  signed: "Подписан",
  approved: "Утверждён",
};

export const ORDER_ATTACHMENT_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "jpg",
  "jpeg",
  "png",
] as const;

export const ORDER_ATTACHMENT_ACCEPT = ORDER_ATTACHMENT_EXTENSIONS.map(
  (ext) => `.${ext}`,
).join(",");

export const MAX_ORDER_ATTACHMENT_MB = 10;
