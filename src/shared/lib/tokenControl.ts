import { LOCAL_LOCK_STORAGE_KEY, SESSION_LOCK_STORAGE_KEY } from "./sessionLock/model";

const TOKEN_KEY = "interlink/token";
const USER_ID = "interlink/userId";
const USER_DATA_KEY = "interlink/userData";
const OUTGOING_LETTER_COUNT = "interlink/outgoingLetterCount";
const VIEW_MODE_KEY = "interlink/viewMode";
const DARK_MODE_KEY = "interlink/darkMode";
const PROFILE_EXPANDED_KEY = "interlink/profileExpanded";
const EDITOR_RULER_KEY = "interlink/editorRulerEnabled";
const EDITOR_GRID_KEY = "interlink/editorGridEnabled";
const EDITOR_NAV_PANE_KEY = "interlink/editorNavPaneEnabled";
interface IToken {
  token: string;
  userId?: number;
}

export const tokenControl = {
  // Выход или протухший сеанс: стираем всё, что относится к учётной записи,
  // но не трогаем настройки интерфейса (тема, режим просмотра, линейка).
  clearSession: () => {
    [
      TOKEN_KEY,
      USER_ID,
      USER_DATA_KEY,
      OUTGOING_LETTER_COUNT,
      SESSION_LOCK_STORAGE_KEY,
      LOCAL_LOCK_STORAGE_KEY,
    ].forEach((key) => localStorage.removeItem(key));
  },

  // Token
  set: ({ token }: IToken) => {
    localStorage.setItem(TOKEN_KEY, token);
  },

  get: () => {
    return localStorage.getItem(TOKEN_KEY);
  },

  remove: () => {
    localStorage.removeItem(TOKEN_KEY);
  },
  // User id
  setUserId: (userId: number) => {
    localStorage.setItem(USER_ID, userId.toString());
  },

  getUserId: () => {
    return localStorage.getItem(USER_ID);
  },

  removeUserId: () => {
    localStorage.removeItem(USER_ID);
  },

  // Outgoing letter count
  setIncomingLetterCount: (count: number) => {
    localStorage.setItem(OUTGOING_LETTER_COUNT, count.toString());
  },

  getIncomingLetterCount: () => {
    return localStorage.getItem(OUTGOING_LETTER_COUNT);
  },

  removeOutgoingLetterCount: () => {
    localStorage.removeItem(OUTGOING_LETTER_COUNT);
  },

  // User data
  setUserData: (user: unknown) => {
    localStorage.setItem(USER_DATA_KEY, JSON.stringify(user));
  },

  getUserData: () => {
    const data = localStorage.getItem(USER_DATA_KEY);
    return data ? JSON.parse(data) : null;
  },

  removeUserData: () => {
    localStorage.removeItem(USER_DATA_KEY);
  },

  setViewMode: (mode: "list" | "block" | "structure") => {
    localStorage.setItem(VIEW_MODE_KEY, mode);
  },
  getViewMode: () => {
    return localStorage.getItem(VIEW_MODE_KEY);
  },
  removeViewMode: () => {
    localStorage.removeItem(VIEW_MODE_KEY);
  },

  setDarkMode: (isDark: boolean) => {
    localStorage.setItem(DARK_MODE_KEY, isDark.toString());
  },

  getDarkMode: (): boolean => {
    return localStorage.getItem(DARK_MODE_KEY) === "true";
  },

  removeDarkMode: () => {
    localStorage.removeItem(DARK_MODE_KEY);
  },

  setProfileExpanded: (isExpanded: boolean) => {
    localStorage.setItem(PROFILE_EXPANDED_KEY, isExpanded.toString());
  },

  getProfileExpanded: (): boolean => {
    return localStorage.getItem(PROFILE_EXPANDED_KEY) === "true";
  },

  // Линейка в редакторе корреспонденции. По умолчанию выключена (ключа нет),
  // но однажды включённая переживает перезагрузку страницы — пока пользователь
  // сам не снимет галочку.
  setEditorRulerEnabled: (enabled: boolean) => {
    localStorage.setItem(EDITOR_RULER_KEY, String(enabled));
  },

  getEditorRulerEnabled: (): boolean => {
    return localStorage.getItem(EDITOR_RULER_KEY) === "true";
  },

  // Сетка редактора. Как и в Word, показ сетки — настройка приложения, а не
  // свойство документа: живёт рядом с линейкой и не версионируется.
  setEditorGridEnabled: (enabled: boolean) => {
    localStorage.setItem(EDITOR_GRID_KEY, String(enabled));
  },

  getEditorGridEnabled: (): boolean => {
    return localStorage.getItem(EDITOR_GRID_KEY) === "true";
  },

  // Область навигации — та же вкладка «Вид» в Word, тот же принцип хранения.
  setEditorNavPaneEnabled: (enabled: boolean) => {
    localStorage.setItem(EDITOR_NAV_PANE_KEY, String(enabled));
  },

  getEditorNavPaneEnabled: (): boolean => {
    return localStorage.getItem(EDITOR_NAV_PANE_KEY) === "true";
  },
};
