import { useState } from "react";
import { toast } from "@shared/lib";
import type { IBlank } from "../blanks/model";
import { createSampleBlanks } from "../blanks/presets";
import { createDefaultDictionaries, type TDictionaries } from "../dictionaries/model";
import { EMPTY_ORGANIZATION_SETTINGS, type IOrganizationSettings } from "../organization/model";
import { DEFAULT_RULES, type IHrRules } from "../rules/model";
import { parseBlanks, parseDictionaries, parseOrganization, parseRules } from "./parse";

const HR_SETTINGS_STORAGE_KEYS = {
  blanks: "hr_settings_blanks",
  dictionaries: "hr_settings_dictionaries",
  rules: "hr_settings_rules",
  organization: "hr_settings_organization",
} as const;

const read = <T>(key: string, parse: (value: unknown) => T | null, createDefault: () => T): T => {
  try {
    const raw = localStorage.getItem(key);
    return (raw === null ? null : parse(JSON.parse(raw))) ?? createDefault();
  } catch {
    return createDefault();
  }
};

const write = (key: string, value: unknown): boolean => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("Не удалось записать настройки HR", error);
    toast.error(
      "Не удалось сохранить: в браузере не хватает места. Удалите лишние бланки или изображения.",
    );
    return false;
  }
};

const readBlanks = () => read(HR_SETTINGS_STORAGE_KEYS.blanks, parseBlanks, createSampleBlanks);
const readDictionaries = () =>
  read(HR_SETTINGS_STORAGE_KEYS.dictionaries, parseDictionaries, createDefaultDictionaries);
const readRules = () => read(HR_SETTINGS_STORAGE_KEYS.rules, parseRules, () => DEFAULT_RULES);
const readOrganization = () =>
  read(HR_SETTINGS_STORAGE_KEYS.organization, parseOrganization, () => EMPTY_ORGANIZATION_SETTINGS);

/**
 * Временное хранилище настроек HR: бэкенда нет, всё лежит в этом браузере.
 * Реквизиты организации сюда не входят (они на сервере) — только её выбор и руководитель.
 * С появлением API меняется только этот хук. Методы возвращают `false`, если
 * запись не удалась, — экран тогда оставляет правки несохранёнными.
 */
export const useHrSettingsStorage = () => {
  const [blanks, setBlanks] = useState(readBlanks);
  const [dictionaries, setDictionaries] = useState(readDictionaries);
  const [rules, setRules] = useState(readRules);
  const [organization, setOrganization] = useState(readOrganization);

  // Изменение ложится на свежие данные: их могла обновить соседняя вкладка.
  const updateBlanks = (change: (current: IBlank[]) => IBlank[]): boolean => {
    const next = change(readBlanks());
    if (!write(HR_SETTINGS_STORAGE_KEYS.blanks, next)) return false;
    setBlanks(next);
    return true;
  };

  const updateDictionaries = (change: (current: TDictionaries) => TDictionaries): boolean => {
    const next = change(readDictionaries());
    if (!write(HR_SETTINGS_STORAGE_KEYS.dictionaries, next)) return false;
    setDictionaries(next);
    return true;
  };

  const saveRules = (next: IHrRules): boolean => {
    if (!write(HR_SETTINGS_STORAGE_KEYS.rules, next)) return false;
    setRules(next);
    return true;
  };

  const updateOrganization = (
    change: (current: IOrganizationSettings) => IOrganizationSettings,
  ): boolean => {
    const next = change(readOrganization());
    if (!write(HR_SETTINGS_STORAGE_KEYS.organization, next)) return false;
    setOrganization(next);
    return true;
  };

  return {
    blanks,
    updateBlanks,
    dictionaries,
    updateDictionaries,
    rules,
    saveRules,
    organization,
    updateOrganization,
  };
};
