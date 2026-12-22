import React, { useState } from "react";
import type { IStructureLetterRef } from "./types";

const STORAGE_KEY = "correspondence_open_structures";

/**
 * Раскрыта ли структура письма в реестре. Состояние запоминается в
 * localStorage по id письма, чтобы раскрытые карточки переживали перезагрузку.
 */
export const useStructureOpenState = (item: Pick<IStructureLetterRef, "id">) => {
  const [open, setOpen] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw || !item?.id) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed[item.id] || parsed[String(item.id)]);
    } catch {
      return false;
    }
  });

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item?.id) return;

    const next = !open;
    setOpen(next);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      if (next) {
        parsed[String(item.id)] = true;
      } else {
        delete parsed[String(item.id)];
        delete parsed[item.id];
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    } catch (err) {
      console.error(err);
    }
  };

  return { open, handleToggle };
};
