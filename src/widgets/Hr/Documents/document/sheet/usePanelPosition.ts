import { useState, useSyncExternalStore } from "react";
import {
  DEFAULT_PANEL_POSITION,
  NARROW_SCREEN_QUERY,
  PANEL_POSITION_STORAGE_KEY,
  PANEL_POSITIONS,
  type TPanelPosition,
} from "../model";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(NARROW_SCREEN_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const isNarrowScreen = () => window.matchMedia(NARROW_SCREEN_QUERY).matches;

const readPosition = () => {
  const saved = localStorage.getItem(PANEL_POSITION_STORAGE_KEY);
  return PANEL_POSITIONS.find((item) => item === saved) ?? DEFAULT_PANEL_POSITION;
};

/** Где стоит панель документа; на узком экране она всегда под листом. */
export const usePanelPosition = () => {
  const [chosen, setChosen] = useState(readPosition);
  const isNarrow = useSyncExternalStore(subscribe, isNarrowScreen);

  const choose = (position: TPanelPosition) => {
    setChosen(position);
    localStorage.setItem(PANEL_POSITION_STORAGE_KEY, position);
  };

  const position: TPanelPosition = isNarrow ? "bottom" : chosen;
  return { position, choose, isNarrow };
};
