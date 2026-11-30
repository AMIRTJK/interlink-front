import { useMemo } from "react";
import {
  useUnreadCounts,
  sumUnreadCounts,
  INTERNAL_INCOMING_UNREAD_SOURCES,
  INTERNAL_OUTGOING_UNREAD_SOURCES,
  INTERNAL_DRAFTS_UNREAD_SOURCES,
} from "@entities/correspondence";

export interface IMailboxBadges {
  incoming?: number;
  outgoing?: number;
  drafts?: number;
}

/**
 * Бейджи «Входящих», «Исходящих» и «Черновиков» внутренней корреспонденции — число
 * непрочитанных писем. «Исходящие» и «Черновики» — сумма непрочитанных по всем их
 * вкладкам; запросы общие со счётчиками вкладок реестра.
 */
export const useInternalMailboxBadges = (isEnabled: boolean): IMailboxBadges => {
  const incomingCounts = useUnreadCounts({ sources: INTERNAL_INCOMING_UNREAD_SOURCES, isEnabled });
  const outgoingCounts = useUnreadCounts({ sources: INTERNAL_OUTGOING_UNREAD_SOURCES, isEnabled });
  const draftsCounts = useUnreadCounts({ sources: INTERNAL_DRAFTS_UNREAD_SOURCES, isEnabled });

  const incoming = sumUnreadCounts(incomingCounts);
  const outgoing = sumUnreadCounts(outgoingCounts);
  const drafts = sumUnreadCounts(draftsCounts);

  return useMemo(() => ({ incoming, outgoing, drafts }), [incoming, outgoing, drafts]);
};
