import { Input } from "antd";
import { FormSelect } from "../../../../Form";
import { ORG_TYPES, type IEmployee } from "../../../model";
import { UNIT_KIND_LABELS, UNIT_KINDS, type IUnit } from "../model";
import { CREATE_KINDS } from "./createModel";
import { Field } from "./Field";
import { HeadPicker } from "./HeadPicker";
import { getFieldError, getParentOptions, type IUnitDraft, type TUnitError } from "./model";
import { ParentSelect } from "./ParentSelect";

interface IProps {
  unit: IUnit;
  units: IUnit[];
  people: IEmployee[];
  draft: IUnitDraft;
  error: TUnitError | null;
  onChange: (patch: Partial<IUnitDraft>) => void;
}

const CONTROL = "h-9! w-full";
const KIND_OPTIONS = UNIT_KINDS.map((kind) => ({ value: kind, label: UNIT_KIND_LABELS[kind] }));

export const UnitFields = ({ unit, units, people, draft, error, onChange }: IProps) => {
  const { isPerson, placeholder } = CREATE_KINDS[draft.kind];
  const nameLabel = isPerson ? "Должность" : "Название";
  const nameError = getFieldError(error, "name");
  const codeError = getFieldError(error, "code");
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
      {unit.dept ? (
        <Field label="Код" error={codeError}>
          <Input
            className={CONTROL}
            aria-label="Код"
            status={codeError ? "error" : undefined}
            placeholder={codeError ? undefined : "finance"}
            value={draft.code}
            onChange={(event) => onChange({ code: event.target.value })}
          />
        </Field>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Аббревиатура">
            <Input
              className={CONTROL}
              aria-label="Аббревиатура"
              value={draft.shortName}
              onChange={(event) => onChange({ shortName: event.target.value })}
            />
          </Field>
          <Field label="Вид организации">
            <FormSelect
              className={CONTROL}
              aria-label="Вид организации"
              value={draft.orgType}
              options={ORG_TYPES.map((type) => ({ value: type, label: type }))}
              onChange={(orgType: string) => onChange({ orgType })}
            />
          </Field>
        </div>
      )}
      <Field label="Подчиняется">
        <ParentSelect
          value={draft.parentId}
          options={getParentOptions(units, unit)}
          emptyLabel="Верхний уровень (никому)"
          onChange={(parentId) => onChange({ parentId })}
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
          className={CONTROL}
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          aria-label="Штатных единиц"
          status={plannedError ? "error" : undefined}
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
