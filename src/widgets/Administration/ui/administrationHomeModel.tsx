import * as React from "react";
import { Users, ShieldCheck, Settings, UserCog, KeyRound } from "lucide-react";
import { AppRoutes } from "@shared/config";

export const SUBMODULES: {
  key: string;
  route: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  accent: string;
}[] = [
  {
    key: "users",
    route: AppRoutes.ADMINISTRATION_USERS,
    title: "Пользователи",
    description:
      "Управление учётными записями сотрудников: просмотр, добавление, роли, статусы и доступы.",
    icon: <Users size={22} />,
    accent: "rgb(var(--th-accent-rgb))",
  },
  {
    key: "roles",
    route: AppRoutes.ADMINISTRATION_ROLES,
    title: "Роли и доступы",
    description:
      "Настройка ролей, прав доступа и разрешений для модулей системы электронного документооборота.",
    icon: <ShieldCheck size={22} />,
    accent: "#8B5CF6",
  },
  {
    key: "access",
    route: AppRoutes.ADMINISTRATION_ACCESS,
    title: "Доступы",
    description:
      "Организации и отделы системы, назначение ролей пользователям.",
    icon: <KeyRound size={22} />,
    accent: "#F59E0B",
  },
];

// Полупрозрачный оттенок цвета модуля: пастель на светлом фоне, приглушённый
// цвет на тёмном. Сплошные пастельные плашки в тёмной теме горели белым.
export const tint = (color: string, pct: number) =>
  `color-mix(in srgb, ${color} ${pct}%, transparent)`;

export const FEATURES: { icon: React.ReactNode; label: string }[] = [
  { icon: <UserCog size={15} />, label: "Управление сотрудниками" },
  { icon: <KeyRound size={15} />, label: "Права и разрешения" },
  { icon: <Settings size={15} />, label: "Настройка ролей" },
];
