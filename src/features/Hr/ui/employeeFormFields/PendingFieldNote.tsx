import { NoBackendNote } from "@shared/ui";

/** Метка рядом с названием поля; по высоте строки, чтобы поля в ряду не съезжали. */
export const PendingFieldNote = () => (
  <NoBackendNote isCompact className="py-0 leading-4">
    Ждёт бэкенд
  </NoBackendNote>
);
