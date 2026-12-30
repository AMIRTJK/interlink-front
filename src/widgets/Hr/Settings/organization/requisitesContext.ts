import { createContext } from "react";
import type { TRequisiteKey } from "../blanks/model";

export type TRequisiteValues = Partial<Record<TRequisiteKey, string>>;

/** Реквизиты для листа: он рисуется глубоко в списке, просмотре и редакторе бланков. */
export const RequisitesContext = createContext<TRequisiteValues>({});
