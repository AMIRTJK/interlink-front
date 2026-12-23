import {
  Briefcase,
  Building2,
  Calendar,
  FileText,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react";
import type { IUser } from "@entities/login";
import { formatDate, orDash } from "../../tabs/profileInfo/profileInfoLib";

export interface IProfileField {
  key: string;
  label: string;
  /** Пустое значение приходит как `NOT_SET`. */
  value: string;
  Icon: LucideIcon;
}

export const getPersonalFields = (user: IUser | null): IProfileField[] => [
  { key: "inn", label: "ИНН", value: orDash(user?.inn), Icon: FileText },
  {
    key: "birthDate",
    label: "Дата рождения",
    value: formatDate(user?.birth_date || user?.birthday),
    Icon: Calendar,
  },
  { key: "personalEmail", label: "Email", value: orDash(user?.personal_email), Icon: Mail },
  { key: "phone", label: "Телефон", value: orDash(user?.phone), Icon: Phone },
  { key: "address", label: "Адрес", value: orDash(user?.address), Icon: MapPin },
];

export const getWorkFields = (user: IUser | null): IProfileField[] => [
  { key: "organization", label: "Организация", value: orDash(user?.organization?.name), Icon: Building2 },
  { key: "position", label: "Должность", value: orDash(user?.position), Icon: Briefcase },
  { key: "workEmail", label: "Корпоративный Email", value: orDash(user?.work_email), Icon: Mail },
  { key: "workPhone", label: "Корпоративный телефон", value: orDash(user?.work_phone), Icon: Phone },
];
