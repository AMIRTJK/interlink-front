import { useQuery } from "@tanstack/react-query";
import { documentsRepository } from "../storage";
import { DOCUMENTS_KEY_ROOT, getSheetKeys, LOCAL_QUERY_OPTIONS } from "./keys";

/** `data === null` — документа нет. */
export const useLocalDocument = (id: string) =>
  useQuery({
    ...LOCAL_QUERY_OPTIONS,
    queryKey: getSheetKeys(DOCUMENTS_KEY_ROOT).record(id),
    queryFn: () => documentsRepository.get(id),
  });
