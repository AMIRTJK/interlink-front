import { createLucideIcon } from "lucide-react";

/** Три человека: в lucide такой иконки нет, контур взят из макета. */
export const EmployeesIcon = createLucideIcon("employees", [
  ["circle", { cx: "12", cy: "7", r: "3", key: "center-head" }],
  ["circle", { cx: "4", cy: "9", r: "2", key: "left-head" }],
  ["circle", { cx: "20", cy: "9", r: "2", key: "right-head" }],
  ["path", { d: "M7 21v-3a5 5 0 0 1 10 0v3", key: "center-body" }],
  [
    "path",
    {
      d: "M1 19v-2a3 3 0 0 1 3-3h1M23 19v-2a3 3 0 0 0-3-3h-1",
      key: "side-bodies",
    },
  ],
]);
