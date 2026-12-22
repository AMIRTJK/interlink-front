import type { IRegistryLetter } from "../letter";
import { IGroupedStructureLetters } from "./types";

export const groupLettersByDate = (documents: IRegistryLetter[]): IGroupedStructureLetters[] => {
  const groups = new Map<string, IRegistryLetter[]>();
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();

  const sortedDocs = Array.isArray(documents)
    ? [...documents].sort((a, b) => (Number(b?.id) || 0) - (Number(a?.id) || 0))
    : [];

  sortedDocs.forEach((doc) => {
    const d = doc.created_at ? new Date(doc.created_at) : new Date();
    const dateStr = d.toDateString();
    let label = d.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });

    if (dateStr === today) label = "Сегодня";
    else if (dateStr === yesterday) label = "Вчера";

    const group = groups.get(label);
    if (group) group.push(doc);
    else groups.set(label, [doc]);
  });

  return Array.from(groups, ([label, items]) => ({ label, items }));
};
