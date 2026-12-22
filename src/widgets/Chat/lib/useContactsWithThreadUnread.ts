import { useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useThreadReadState } from "./useThreadReadState";
import { getCachedThreadCounts } from "../api/chatMessageCache";
import type { Contact } from "../model";
import type { useChatData } from "./useChatData";

export const useContactsWithThreadUnread = (data: ReturnType<typeof useChatData>) => {
  const { markThreadSeen, getUnreadThreadCount } = useThreadReadState();
  const queryClient = useQueryClient();

  // Непрочитанные ответы в ветках суммируются со счётчиком основного тела чата,
  // чтобы беседа во вкладке чатов подсвечивала новые сообщения в тредах.
  const contacts = useMemo<Contact[]>(() => {
    const activeThreadCounts = new Map<string, number>();
    data.messages.forEach((message) => {
      if (message.threadCount) {
        activeThreadCounts.set(message.id, message.threadCount);
      }
    });

    const cachedThreadCounts = getCachedThreadCounts(
      queryClient,
      data.contacts.map((contact) => Number(contact.id)),
    );

    return data.contacts.map((contact) => {
      const convId = Number(contact.id);
      const merged = new Map<string, number>();

      cachedThreadCounts.get(convId)?.forEach((count, messageId) => {
        merged.set(String(messageId), count);
      });

      if (convId === data.activeConversationId) {
        activeThreadCounts.forEach((count, messageId) => {
          merged.set(messageId, Math.max(merged.get(messageId) ?? 0, count));
        });
      }

      let threadUnread = 0;
      merged.forEach((count, messageId) => {
        if (count > 0) threadUnread += getUnreadThreadCount(messageId, count);
      });

      if (threadUnread === 0) return contact;
      return {
        ...contact,
        unreadCount: (contact.unreadCount ?? 0) + threadUnread,
      };
    });
  }, [
    data.activeConversationId,
    data.contacts,
    data.messages,
    getUnreadThreadCount,
    queryClient,
  ]);

  const activeContact = useMemo<Contact | null>(() => {
    return (
      contacts.find((c) => c.id === String(data.activeConversationId)) ??
      data.activeContact
    );
  }, [contacts, data.activeConversationId, data.activeContact]);

  const totalUnread = useMemo(() => {
    const threadUnreadTotal = contacts.reduce(
      (sum, c) => sum + (c.unreadCount ?? 0),
      0,
    );
    return Math.max(data.counters.unread_messages, threadUnreadTotal);
  }, [contacts, data.counters.unread_messages]);

  return { contacts, activeContact, totalUnread, markThreadSeen, getUnreadThreadCount };
};
