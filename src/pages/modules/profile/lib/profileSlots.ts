import { lazy } from "react";
import type { IProfileSlots } from "@features/Profile";

const loadCalendar = () => import("@widgets/Calendar");
const loadPersonalTasksRegistry = () => import("@widgets/PersonalTasksRegistry");
const loadAuthWelcome = () => import("@widgets/AuthWelcome");

/** Виджеты, которые страница встраивает в личный кабинет. */
export const PROFILE_SLOTS: IProfileSlots = {
  tasks: {
    Component: lazy(() =>
      loadPersonalTasksRegistry().then((m) => ({
        default: m.PersonalTasksRegistry,
      })),
    ),
    preload: loadPersonalTasksRegistry,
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
