import { useState } from "react";
import { Save } from "lucide-react";
import { cn, toast } from "@shared/lib";
import { HrSelect } from "../../common";
import {
  CARD_CLASS,
  FIELD_CLASS,
  HINT_CLASS,
  LABEL_CLASS,
  PRIMARY_BUTTON_CLASS,
  TextField,
  useReportDirty,
} from "../common";
import type { IOrganizationSettings } from "../organization/model";
import { OrganizationCard } from "../organization/OrganizationCard";
import { splitSteps, toForm, toRules, validateRules, type IRulesForm } from "./lib";
import { CURRENCIES, CURRENCY_LABELS, FORMAT_MAX, type IHrRules } from "./model";
import { RulesPreview } from "./RulesPreview";

interface IProps {
  rules: IHrRules;
  /** Вернёт `false`, если записать не удалось: правки остаются в форме. */
  onSave: (rules: IHrRules) => boolean;
  organization: IOrganizationSettings;
  updateOrganization: (
    change: (current: IOrganizationSettings) => IOrganizationSettings,
  ) => boolean;
  onDirtyChange: (isDirty: boolean) => void;
  /** Выполнит действие сразу или после согласия потерять правки. */
  guard: (action: () => void) => void;
}

const CURRENCY_OPTIONS = CURRENCIES.map((value) => ({ value, label: CURRENCY_LABELS[value] }));
const STEPS_MAX = 2000;

export const RulesTab = ({
  rules,
  onSave,
  organization,
  updateOrganization,
  onDirtyChange,
  guard,
}: IProps) => {
  const [form, setForm] = useState<IRulesForm>(() => toForm(rules));
  const errors = validateRules(form);
  const isValid = Object.values(errors).every((error) => !error);
  const isDirty = JSON.stringify(form) !== JSON.stringify(toForm(rules));
  const [isOrganizationDirty, setIsOrganizationDirty] = useState(false);
  useReportDirty(isDirty || isOrganizationDirty, onDirtyChange);

  const patch = (change: Partial<IRulesForm>) => setForm((prev) => ({ ...prev, ...change }));

  const selectOrganization = (selectedId: number) => {
    const select = () => updateOrganization((current) => ({ ...current, selectedId }));
    // Правила при смене организации не теряются, поэтому спрашиваем только о её правках.
    if (!isOrganizationDirty) {
      select();
      return;
    }
    guard(() => {
      const isSelected = select();
      // Согласие сбросило общую отметку окна, а правила могли остаться несохранёнными.
      onDirtyChange(isDirty || !isSelected);
    });
  };

  const handleSave = () => {
    const next = toRules(form);
    if (!onSave(next)) return;
    setForm(toForm(next));
    toast.success("Настройки сохранены в этом браузере");
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <form
        className={cn(CARD_CLASS, "min-w-0 space-y-3.5 p-4 sm:p-5")}
        onSubmit={(e) => {
          e.preventDefault();
          if (isDirty && isValid) handleSave();
        }}
      >
        <div>
          <h3 className="text-[15px] font-semibold">Правила подготовки</h3>
          <p className={HINT_CLASS}>Подготовьте значения для будущих подмодулей.</p>
        </div>
        <TextField
          label="Формат номера документов"
          hint="Используйте {ГОД} и обязательный {001}. Пока это образец: документам номера не выдаются."
          value={form.documentFormat}
          error={errors.documentFormat}
          maxLength={FORMAT_MAX}
          onChange={(documentFormat) => patch({ documentFormat })}
        />
        <TextField
          label="Формат номера приказов"
          hint="Используйте {ГОД} и обязательный {001}. Пока это образец: к приказам он не применяется."
          value={form.orderFormat}
          error={errors.orderFormat}
          maxLength={FORMAT_MAX}
          onChange={(orderFormat) => patch({ orderFormat })}
        />
        <div className="grid items-start gap-3 min-[420px]:grid-cols-2">
          <TextField
            label="Испытательный срок, месяцев"
            value={form.probationMonths}
            error={errors.probationMonths}
            inputMode="numeric"
            maxLength={2}
            onChange={(probationMonths) => patch({ probationMonths })}
          />
          <TextField
            label="Рабочий день, часов"
            value={form.workdayHours}
            error={errors.workdayHours}
            inputMode="decimal"
            maxLength={5}
            onChange={(workdayHours) => patch({ workdayHours })}
          />
        </div>
        <HrSelect
          label="Валюта по умолчанию"
          value={form.currency}
          options={CURRENCY_OPTIONS}
          onChange={(value) => {
            const currency = CURRENCIES.find((item) => item === value);
            if (currency) patch({ currency });
          }}
        />
        <p className={HINT_CLASS}>
          Испытательный срок, рабочий день и валюта пока ни к чему не применяются: значения только
          запоминаются для будущих подмодулей.
        </p>
        <label className="block space-y-1">
          <span className={LABEL_CLASS}>Этапы согласования</span>
          <textarea
            value={form.approvalSteps}
            rows={4}
            maxLength={STEPS_MAX}
            onChange={(e) => patch({ approvalSteps: e.target.value })}
            placeholder="Каждый этап с новой строки"
            className={cn(FIELD_CLASS, "block min-h-20 resize-y py-2 leading-5")}
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-3.5 dark:border-th-high/70">
          <span role="status" className="text-xs text-slate-600 dark:text-slate-300">
            {isDirty ? "Есть несохранённые изменения" : "Изменений нет"}
          </span>
          <button type="submit" disabled={!isDirty || !isValid} className={PRIMARY_BUTTON_CLASS}>
            <Save size={14} aria-hidden />
            Сохранить настройки
          </button>
        </div>
      </form>
      <div className="min-w-0 space-y-4">
        <RulesPreview
          documentFormat={errors.documentFormat ? null : form.documentFormat}
          orderFormat={errors.orderFormat ? null : form.orderFormat}
          steps={splitSteps(form.approvalSteps)}
        />
        <OrganizationCard
          settings={organization}
          onSelect={selectOrganization}
          onSaveHead={(id, head) =>
            updateOrganization((current) => ({
              ...current,
              heads: { ...current.heads, [id]: head },
            }))
          }
          onDirtyChange={setIsOrganizationDirty}
        />
      </div>
    </div>
  );
};
