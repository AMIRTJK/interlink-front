export type TSettingsTab = "blanks" | "dictionaries" | "rules";

export const SETTINGS_PANEL_ID = "hr-settings-panel";
export const getSettingsTabId = (tab: TSettingsTab) => `hr-settings-tab-${tab}`;
