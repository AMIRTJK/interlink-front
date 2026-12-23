import { useSyncExternalStore } from "react";
import {
  CABINET_BORDERS_CHANGE_EVENT,
  readCabinetBorders,
  writeCabinetBorders,
} from "@shared/config";

const subscribe = (onChange: () => void) => {
  window.addEventListener(CABINET_BORDERS_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CABINET_BORDERS_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

const toggleBorders = () => writeCabinetBorders(!readCabinetBorders());

/** Рамки блоков: одно значение на навигацию всего портала и блоки кабинета. */
export const useCabinetBorders = () => {
  const hasBorders = useSyncExternalStore(subscribe, readCabinetBorders);
  return { hasBorders, toggleBorders };
};
