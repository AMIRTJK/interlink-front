import { lazy } from "react";
import type { IProfileSlots } from "@features/Profile";

const loadNotebook = () => import("@widgets/Notebook");
const loadCalendar = () => import("@widgets/Calendar");
const loadAuthWelcome = () => import("@widgets/AuthWelcome");

/** Виджеты, которые страница встраивает в личный кабинет. */
export const PROFILE_SLOTS: IProfileSlots = {
  tasks: {
    Component: lazy(() =>
      loadNotebook().then((m) => ({ default: m.Notebook })),
    ),
    preload: loadNotebook,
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
