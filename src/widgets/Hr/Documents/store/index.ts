import { createContext } from "react";
import { DOCUMENTS_STORE } from "./documentsStore";
import type { ISheetStore } from "./model";

export type { ISheetStore } from "./model";

/** Раздел, чей лист открыт. Без провайдера — кадровые документы. */
export const SheetStoreContext = createContext<ISheetStore>(DOCUMENTS_STORE);
