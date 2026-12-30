import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { ApiRoutes } from "@shared/api";
import { toast, useMutationQuery } from "@shared/lib";
import { NoBackendNote } from "../../common";
import { PRIMARY_BUTTON_CLASS, TextField, useReportDirty } from "../common";
import {
  buildPayload,
  getChanges,
  toOrganizationForm,
  validateChanges,
  type TFormChanges,
} from "./lib";
import {
  INN_LENGTH,
  REQUISITE_MAX,
  type IOrganization,
  type IOrganizationHead,
  type TOrganizationField,
  type TOrganizationPayload,
} from "./model";
import { getOrganizationUrl } from "./useOrganizations";

interface IProps {
  organization: IOrganization;
  head: IOrganizationHead;
  /** Идёт обновление: на старых данных полный объект отправлять нельзя. */
  isRefreshing: boolean;
  onSaveHead: (head: IOrganizationHead) => boolean;
  /** Дождаться свежих данных организации; `false` — не получилось. */
  onReload: () => Promise<boolean>;
  onDirtyChange: (isDirty: boolean) => void;
}

interface IFieldConfig {
  key: TOrganizationField;
  label: string;
  maxLength: number;
  inputMode?: "numeric" | "tel" | "email";
}

const FIELDS: IFieldConfig[] = [
  { key: "name", label: "Название", maxLength: REQUISITE_MAX },
  { key: "inn", label: "ИНН", maxLength: INN_LENGTH, inputMode: "numeric" },
  { key: "address", label: "Адрес", maxLength: REQUISITE_MAX },
  { key: "phone", label: "Телефон", maxLength: REQUISITE_MAX, inputMode: "tel" },
  { key: "email", label: "Почта", maxLength: REQUISITE_MAX, inputMode: "email" },
];
const HEAD_FIELDS = [
  { key: "head", label: "Руководитель" },
  { key: "headPosition", label: "Должность руководителя" },
] as const;

export const OrganizationForm = ({
  organization,
  head,
  isRefreshing,
  onSaveHead,
  onReload,
  onDirtyChange,
}: IProps) => {
  const [edits, setEdits] = useState<TFormChanges>({});
  const initial = toOrganizationForm(organization, head);
  const form = { ...initial, ...edits };
  const { head: newHead, headPosition: newHeadPosition, ...changes } = getChanges(initial, edits);
  const isHeadDirty = newHead !== undefined || newHeadPosition !== undefined;
  const isServerDirty = Object.keys(changes).length > 0;
  const isDirty = isHeadDirty || isServerDirty;
  const errors = validateChanges(changes);
  const isValid = Object.keys(errors).length === 0;
  useReportDirty(isDirty, onDirtyChange);

  const { mutate, isPending } = useMutationQuery<TOrganizationPayload>({
    url: ApiRoutes.UPDATE_ORGANIZATION.replace(":id", String(organization.id)),
    method: "PUT",
    messages: {
      success: "Реквизиты организации сохранены",
      invalidate: [ApiRoutes.GET_ORGANIZATIONS, getOrganizationUrl(organization.id)],
    },
  });

  const canSave = isDirty && isValid && !isPending && !isRefreshing;

  const patch = (change: TFormChanges) => setEdits((prev) => ({ ...prev, ...change }));

  /** Отправленные правки уступают место ответу сервера; введённое после отправки остаётся. */
  const finishSaving = async (sent: TFormChanges) => {
    if (!(await onReload())) return;
    setEdits((prev) => {
      const next = { ...prev };
      for (const { key } of FIELDS) {
        if (next[key] === sent[key]) delete next[key];
      }
      return next;
    });
  };

  const handleSave = () => {
    if (isHeadDirty) {
      const isSaved = onSaveHead({
        head: newHead ?? head.head,
        headPosition: newHeadPosition ?? head.headPosition,
      });
      if (!isSaved) return;
      if (!isServerDirty) toast.success("Руководитель сохранён в этом браузере");
    }
    if (isServerDirty) {
      mutate(buildPayload(organization, changes), { onSuccess: () => void finishSaving(edits) });
    }
  };

  return (
    <form
      className="space-y-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSave) handleSave();
      }}
    >
      {FIELDS.map(({ key, ...field }) => (
        <TextField
          key={key}
          {...field}
          value={form[key]}
          error={errors[key]}
          hint={
            organization[key] === undefined
              ? "Сервер не прислал это поле: без вашей правки оно не отправится."
              : undefined
          }
          onChange={(value) => patch({ [key]: value })}
        />
      ))}
      <div className="space-y-3 rounded-xl border border-zinc-200 bg-slate-500/5 p-3 dark:border-th-high/70">
        <NoBackendNote>
          Руководитель и его должность хранятся только в этом браузере и на сервер не уходят.
        </NoBackendNote>
        <div className="grid items-start gap-3 min-[420px]:grid-cols-2">
          {HEAD_FIELDS.map(({ key, label }) => (
            <TextField
              key={key}
              label={label}
              value={form[key]}
              maxLength={REQUISITE_MAX}
              onChange={(value) => patch({ [key]: value })}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-3.5 dark:border-th-high/70">
        <span role="status" className="text-xs text-slate-600 dark:text-slate-300">
          {isDirty ? "Есть несохранённые изменения" : "Изменений нет"}
        </span>
        <button type="submit" disabled={!canSave} className={PRIMARY_BUTTON_CLASS}>
          {isPending ? (
            <Loader2 size={14} className="animate-spin motion-reduce:animate-none" aria-hidden />
          ) : (
            <Save size={14} aria-hidden />
          )}
          Сохранить реквизиты
        </button>
      </div>
    </form>
  );
};
