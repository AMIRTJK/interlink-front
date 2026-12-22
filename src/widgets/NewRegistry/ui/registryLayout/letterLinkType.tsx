import { CornerUpLeft, Forward } from "lucide-react";
import type { IRegistryLetter } from "../../lib/letter";

export const getLinkTypeInfo = (data: IRegistryLetter, isIncoming?: boolean) => {
  if (isIncoming) return null;
  const linkType = data?.link_type || data?.relation_type;
  if (linkType === "reply") {
    return {
      isReply: true,
      label: data?.relation_label || "Ответное письмо",
      borderColor: "border-l-4! border-l-emerald-500!",
      badgeClass:
        "bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
      icon: <CornerUpLeft size={11} className="flex-shrink-0" />,
    };
  }
  if (linkType === "forward") {
    return {
      isForward: true,
      label: data?.relation_label || "Пересланное письмо",
      borderColor: "border-l-4! border-l-purple-500!",
      badgeClass:
        "bg-purple-50 text-purple-700 border border-purple-200/80 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
      icon: <Forward size={11} className="flex-shrink-0" />,
    };
  }
  return null;
};
