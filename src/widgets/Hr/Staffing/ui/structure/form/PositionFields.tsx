import { Input } from "antd";
import { FormSelect } from "../../../../Form";
import type { IUnit } from "../model";
import { Field } from "./Field";
import { getFieldError, type IPositionDraft, type TPositionError } from "./model";
import { ParentSelect } from "./ParentSelect";

interface IProps {
  units: IUnit[];
  draft: IPositionDraft;
  error: TPositionError | null;
  /** Перенести существующую должность в другой отдел нельзя. */
  isParentLocked: boolean;
  onChange: (patch: Partial<IPositionDraft>) => void;
}

const CONTROL = "h-9! w-full";

export const PositionFields = ({ units, draft, error, isParentLocked, onChange }: IProps) => {
  const getStatus = (field: TPositionError["field"]) =>
    getFieldError(error, field) ? "error" : undefined;
  const parent = units.find((unit) => unit.id === draft.parentId);

  return (
    <div className="grid gap-4">
      <Field label="Тип">
        <Input disabled className={CONTROL} aria-label="Тип" value="Должность" />
      </Field>
      <Field label="Должность" error={getFieldError(error, "name")}>
        <Input
          className={CONTROL}
          aria-label="Должность"
          maxLength={200}
          status={getStatus("name")}
          placeholder={getStatus("name") ? undefined : "Старший специалист"}
          value={draft.name}
          onChange={(event) => onChange({ name: event.target.value })}
        />
      </Field>
      <Field label="Подчиняется" error={getFieldError(error, "parentId")}>
        <ParentSelect
          value={draft.parentId}
          options={units.filter((unit) => unit.dept)}
          emptyLabel="Выберите отдел"
          status={getStatus("parentId")}
          isDisabled={isParentLocked}
          onChange={(parentId) => onChange({ parentId })}
        />
      </Field>
      {parent && !parent.org && (
        <Field
          label="Организация"
          hint="С первой должностью отдел встанет под эту организацию."
          error={getFieldError(error, "orgId")}
        >
          <FormSelect
            className={CONTROL}
            aria-label="Организация должности"
            status={getStatus("orgId")}
            placeholder="Выберите организацию"
            value={draft.orgId}
            onChange={(orgId: number) => onChange({ orgId })}
            options={units
              .filter((unit) => !unit.dept && unit.org)
              .map((unit) => ({ value: unit.org?.id, label: unit.name }))}
          />
        </Field>
      )}
      <Field label="Штатных единиц" error={getFieldError(error, "slots")}>
        <Input
          className={CONTROL}
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          aria-label="Штатных единиц"
          status={getStatus("slots")}
          value={draft.slots}
          onChange={(event) => onChange({ slots: event.target.value })}
        />
      </Field>
      <Field label="Оклад" error={getFieldError(error, "salary")}>
        <Input
          className={CONTROL}
          type="number"
          min={0}
          step="0.01"
          placeholder="0"
          aria-label="Оклад"
          status={getStatus("salary")}
          value={draft.salary}
          onChange={(event) => onChange({ salary: event.target.value })}
        />
      </Field>
    </div>
  );
};
