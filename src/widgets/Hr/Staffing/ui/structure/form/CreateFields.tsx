import { Input } from "antd";
import type { IEmployee } from "../../../model";
import { UNIT_KIND_LABELS, UNIT_KINDS, type IUnit } from "../model";
import { CREATE_KINDS, type ICreateDraft, type TCreateError } from "./createModel";
import { Field } from "./Field";
import { FormSelect } from "../../../../Form";
import { HeadPicker } from "./HeadPicker";
import { getFieldError } from "./model";

interface IProps {
  draft: ICreateDraft;
  error: TCreateError | null;
  onChange: (patch: Partial<ICreateDraft>) => void;
  units: IUnit[];
  people: IEmployee[];
}

const CONTROL = "h-9! w-full";
const NO_PARENT = "";
const KIND_OPTIONS = UNIT_KINDS.map((kind) => ({
  value: kind,
  label: UNIT_KIND_LABELS[kind],
}));

export const CreateFields = ({ draft, error, onChange, units, people }: IProps) => {
  const { isPerson, placeholder } = CREATE_KINDS[draft.kind];
  const nameLabel = isPerson ? "Должность" : "Название";
  const nameError = getFieldError(error, "name");
  const plannedError = getFieldError(error, "planned");

  return (
    <div className="grid gap-4">
      <Field label="Тип">
        <FormSelect
          className={CONTROL}
          aria-label="Тип"
          listHeight={320}
          value={draft.kind}
          options={KIND_OPTIONS}
          onChange={(kind) => onChange({ kind })}
        />
      </Field>
      <Field label={nameLabel} error={nameError}>
        <Input
          className={CONTROL}
          aria-label={nameLabel}
          maxLength={200}
          status={nameError ? "error" : undefined}
          placeholder={nameError ? undefined : placeholder}
          value={draft.name}
          onChange={(event) => onChange({ name: event.target.value })}
        />
      </Field>
      <Field label="Подчиняется">
        <FormSelect
          className={CONTROL}
          aria-label="Подчиняется"
          value={draft.parentId ?? NO_PARENT}
          onChange={(id: string) => onChange({ parentId: id || null })}
          options={[
            { value: NO_PARENT, label: "Верхний уровень (никому)" },
            ...units.map((unit) => ({
              value: unit.id,
              label: <span style={{ paddingLeft: Math.min(unit.depth, 8) * 14 }}>{unit.name}</span>,
            })),
          ]}
        />
      </Field>
      <Field label={isPerson ? "Кто занимает должность" : "Руководитель"}>
        <HeadPicker
          people={people}
          value={draft.headId}
          onChange={(headId) => onChange({ headId })}
        />
        {!draft.headId && (
          <Input
            className={`${CONTROL} mt-2!`}
            aria-label="Имя руководителя вручную"
            maxLength={200}
            placeholder="или введите имя вручную"
            value={draft.headName}
            onChange={(event) => onChange({ headName: event.target.value })}
          />
        )}
      </Field>
      <Field label="Штатных единиц" error={plannedError}>
        <Input
          status={plannedError ? "error" : undefined}
          className={CONTROL}
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          aria-label="Штатных единиц"
          value={draft.planned}
          onChange={(event) => onChange({ planned: event.target.value })}
        />
      </Field>
      <Field label="Заметка">
        <Input.TextArea
          rows={2}
          maxLength={2000}
          aria-label="Заметка"
          value={draft.note}
          onChange={(event) => onChange({ note: event.target.value })}
        />
      </Field>
    </div>
  );
};
