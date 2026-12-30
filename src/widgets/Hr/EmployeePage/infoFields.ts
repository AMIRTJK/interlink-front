import {
  Briefcase,
  Building2,
  Calendar,
  CalendarCheck,
  CreditCard,
  Hash,
  Landmark,
  Mail,
  MapPin,
  Phone,
  ScrollText,
  Shield,
  User,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { type IEmployee, money } from "../Employees/model";
import { formatDate, genderLabel } from "./lib";

export interface IInfoField {
  label: string;
  icon: LucideIcon;
  value?: string;
  /** Поля ещё нет в ответе API. */
  isMissingInApi?: boolean;
  /** Подпись кнопки копирования; без неё кнопки нет. */
  copyLabel?: string;
  /** Логин копируется без кода страны. */
  isLogin?: boolean;
  isAccent?: boolean;
}

export interface IInfoSection {
  title: string;
  fields: IInfoField[];
}

export const buildInfoSections = (e: IEmployee): IInfoSection[] => {
  const { raw } = e;
  return [
    {
      title: "Персональные данные",
      fields: [
        { label: "Дата рождения", icon: Calendar, value: formatDate(raw.birth_date) },
        { label: "Пол", icon: User, value: genderLabel(raw.gender) },
        {
          label: "Номер паспорта",
          icon: ScrollText,
          value: [raw.passport_series, raw.passport_number].filter(Boolean).join(" "),
        },
        { label: "ИНН", icon: Hash, value: raw.inn },
        { label: "Адрес", icon: MapPin, value: raw.address },
        { label: "Банковский счёт", icon: CreditCard, value: raw.bank_account },
      ],
    },
    {
      title: "Рабочие данные",
      fields: [
        { label: "Должность", icon: Briefcase, value: e.position },
        { label: "Отдел", icon: Building2, value: e.department },
        { label: "Организация", icon: Landmark, value: e.organization },
        {
          label: "Руководитель",
          icon: Users,
          value: raw.supervisor?.full_name || e.supervisorName,
        },
        {
          label: "Дата приёма",
          icon: CalendarCheck,
          value: formatDate(e.hireDate),
          isMissingInApi: !e.hireDate,
        },
        {
          label: "Роль",
          icon: Shield,
          value: (raw.roles ?? []).map((role) => role.name).join(", "),
        },
        {
          label: "Персональный Email",
          icon: Mail,
          value: e.personalEmail,
          copyLabel: "Копировать персональный Email",
        },
        {
          label: "Персональный телефон",
          icon: Phone,
          value: e.personalPhone,
          copyLabel: "Копировать персональный телефон",
        },
        {
          label: "Корпоративный Email",
          icon: Mail,
          value: e.corporateEmail,
          copyLabel: "Копировать корпоративный Email",
        },
        {
          label: "Корпоративный телефон",
          icon: Phone,
          value: e.corporatePhone,
          copyLabel: "Копировать корпоративный телефон",
        },
        {
          label: "Логин",
          icon: Phone,
          value: raw.phone,
          copyLabel: "Копировать логин",
          isLogin: true,
        },
        {
          label: "Оклад",
          icon: Wallet,
          value: money(e.salary, e.salaryCurrency),
          isAccent: true,
        },
      ],
    },
  ];
};
