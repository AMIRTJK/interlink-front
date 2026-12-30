import { useId } from "react";
import { Switch } from "antd";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import { HrSelect } from "../../../common";
import { CARD_CLASS, FIELD_CLASS, LABEL_CLASS } from "../../common";
import {
  BLANK_KINDS,
  BLANK_KIND_LABELS,
  BLANK_NAME_MAX,
  PAPER_THEME_IDS,
  type IBlank,
} from "../model";
import { PAPER_THEMES, paperGradient } from "../paperThemes";

interface IProps {
  blank: IBlank;
  onChange: (patch: Partial<IBlank>) => void;
}

const KIND_OPTIONS = BLANK_KINDS.map((value) => ({ value, label: BLANK_KIND_LABELS[value] }));

export const BlankFields = ({ blank, onChange }: IProps) => {
  const activeId = useId();
  return (
    <section aria-label="Свойства бланка" className={cn(CARD_CLASS, "space-y-3.5 p-4")}>
      <label className="block space-y-1">
        <span className={LABEL_CLASS}>Название бланка</span>
        <input
          value={blank.name}
          maxLength={BLANK_NAME_MAX}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="Например: Бланк для договоров"
          className={cn(FIELD_CLASS, "h-9")}
        />
      </label>
      <HrSelect
        label="Вид бланка"
        value={blank.kind}
        options={KIND_OPTIONS}
        onChange={(value) => {
          const kind = BLANK_KINDS.find((item) => item === value);
          if (kind) onChange({ kind });
        }}
      />
      <div role="group" aria-label="Цветовая тема">
        <p className={cn(LABEL_CLASS, "mb-1.5")} aria-hidden>
          Цветовая тема
        </p>
        <div className="flex flex-wrap gap-2.5 p-0.5">
          {PAPER_THEME_IDS.map((id) => (
            <Tooltip key={id} title={PAPER_THEMES[id].label} zIndex={10000}>
              <button
                type="button"
                onClick={() => onChange({ theme: id })}
                aria-label={PAPER_THEMES[id].label}
                aria-pressed={blank.theme === id}
                style={{ background: paperGradient(id) }}
                className={cn(
                  "size-7 cursor-pointer rounded-full outline-offset-2 outline-th-accent-500 focus-visible:outline-2",
                  blank.theme === id &&
                    "ring-2 ring-th-accent-600 ring-offset-2 ring-offset-white dark:ring-th-accent-400 dark:ring-offset-th-raised",
                )}
              />
            </Tooltip>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={activeId} className={cn(LABEL_CLASS, "cursor-pointer")}>
          Активный — доступен для шаблонов
        </label>
        <Switch
          id={activeId}
          checked={blank.isActive}
          onChange={(isActive) => onChange({ isActive })}
        />
      </div>
    </section>
  );
};
