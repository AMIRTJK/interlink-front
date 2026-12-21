import { toLocalDateInput } from "../../lib/helpers";

export const toDateInput = (iso: string): string => {
  if (!iso) return toLocalDateInput();
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? toLocalDateInput() : toLocalDateInput(d);
};

export const toAssigneeIds = (ids: string[]): number[] =>
  ids.map((id) => Number(id)).filter((n) => Number.isFinite(n) && n > 0);
