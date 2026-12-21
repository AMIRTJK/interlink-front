import React from "react";
import { THEMES, THEME_STORAGE_KEY, readThemeKey } from "@shared/config";

export const useCalendarTheme = () => {
  const [themeKey, setThemeKey] = React.useState(readThemeKey);

  React.useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && e.newValue) {
        setThemeKey(e.newValue);
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const theme = THEMES[themeKey] || THEMES.emerald;

  return { themeKey, theme };
};
