import { lazy } from "react";
import type { IProfileSlots } from "@features/Profile";
import { NotesTab } from "../NotesTab";
import { preloadNotes } from "./notesModules";

const loadCalendar = () => import("@widgets/Calendar");
const loadAuthWelcome = () => import("@widgets/AuthWelcome");

/** Виджеты, которые страница встраивает в личный кабинет. */
export const PROFILE_SLOTS: IProfileSlots = {
  tasks: {
    Component: NotesTab,
    preload: preloadNotes,
  },
  calendar: {
    Component: lazy(() =>
      loadCalendar().then((m) => ({ default: m.Calendar })),
    ),
    preload: loadCalendar,
  },
  welcomePreview: {
    Component: lazy(() =>
      loadAuthWelcome().then((m) => ({ default: m.WelcomePreview })),
    ),
    preload: loadAuthWelcome,
  },
};
