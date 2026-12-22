import { THEMES } from "@shared/config";
import { useDesignSettings } from "@shared/lib";

/**
 * Оформление окон настроек: тема из «Выберите тему» + тёмный режим.
 * accent — акцентный цвет активной темы, gradient — её градиент для кнопок.
 */
export const useSettingsTheme = () => {
  const { currentTheme, isDarkMode } = useDesignSettings();
  const theme = THEMES[currentTheme] || THEMES.emerald;
  const accent = isDarkMode ? theme.dark : theme.light;
  return { accent, gradient: theme.gradient, isDarkMode };
};
