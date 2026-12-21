import { RegistryItem } from "./incomingViewModel";

const getInitials = (fullName: string) => {
  if (!fullName) return "??";
  const parts = fullName.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
};

/** Подписи шапки письма: отправитель, номера, дата и списки получателей. */
export const buildIncomingLetterMeta = (item: RegistryItem) => {
  const ccRecipientsList = item.recipients
    ? item.recipients
        .filter((r) => r.type === "cc" && r.user?.full_name)
        .map((r) => r.user?.full_name)
        .join(", ")
    : "";

  const senderName = item.creator?.full_name || "Министерство Финансов";
  const senderInitials = item.creator?.full_name
    ? getInitials(item.creator.full_name)
    : "МФ";
  const inboundNumber = item.reg_number
    ? item.reg_number.replace(/^[A-Z]+/i, item.my_prefix || "IN")
    : item.my_prefix
      ? `${item.my_prefix}`
      : "—";

  const formattedSentDate = item.sent_at
    ? new Date(item.sent_at).toLocaleDateString("ru-RU")
    : "—";

  const acknowledgedUsers = item.acknowledged_users || [];
  const repliedUsers = item.replied_users || [];
  const forwardedUsers = item.forwarded_users || [];

  return {
    ccRecipientsList,
    senderName,
    senderInitials,
    inboundNumber,
    formattedSentDate,
    acknowledgedUsers,
    repliedUsers,
    forwardedUsers,
  };
};
