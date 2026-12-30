import { useState, type FormEvent } from "react";
import { Button } from "antd";
import { COMMON_TEXTS } from "@shared/config";
import { FormDialog } from "../../../../Form";
import type { IUnit } from "../model";
import {
  getPositionError,
  type IPositionDraft,
  type TPositionError,
  type TUnitDialog,
} from "./model";
import { PositionFields } from "./PositionFields";

type TPositionDialog = Exclude<TUnitDialog, { mode: "create" }>;

interface IProps {
  dialog: TPositionDialog;
  units: IUnit[];
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (draft: IPositionDraft) => void;
}

const HEADERS = {
  newPosition: { title: "Новая должность", description: "Укажите отдел, число ставок и оклад." },
  position: { title: "Изменить должность", description: "Ставок не может быть меньше занятых." },
} as const;

const getInitialDraft = (dialog: TPositionDialog, unit?: IUnit): IPositionDraft =>
  dialog.mode === "newPosition"
    ? { name: "", parentId: dialog.unitId, orgId: dialog.orgId ?? null, slots: "1", salary: "" }
    : {
        name: dialog.position.name,
        parentId: dialog.unitId,
        orgId: unit?.org?.id ?? null,
        slots: String(dialog.position.slots),
        salary: String(dialog.position.salary),
      };

export const PositionDialog = ({ dialog, units, isSaving, onClose, onSubmit }: IProps) => {
  const [draft, setDraft] = useState(() =>
    getInitialDraft(
      dialog,
      units.find((unit) => unit.id === dialog.unitId),
    ),
  );
  const [error, setError] = useState<TPositionError | null>(null);

  const handleChange = (patch: Partial<IPositionDraft>) => {
    setError(null);
    setDraft((current) => ({ ...current, ...patch }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextError = getPositionError(
      draft,
      units.find((unit) => unit.id === draft.parentId),
    );
    setError(nextError);
    if (!nextError) onSubmit({ ...draft, name: draft.name.trim() });
  };

  return (
    <FormDialog {...HEADERS[dialog.mode]} onClose={onClose}>
      <form className="grid gap-5" onSubmit={handleSubmit}>
        <PositionFields
          units={units}
          draft={draft}
          error={error}
          isParentLocked={dialog.mode === "position"}
          onChange={handleChange}
        />
        <div className="flex flex-wrap justify-end gap-2">
          <Button onClick={onClose}>{COMMON_TEXTS.cancel}</Button>
          <Button type="primary" htmlType="submit" loading={isSaving}>
            {dialog.mode === "newPosition" ? "Добавить" : COMMON_TEXTS.save}
          </Button>
        </div>
      </form>
    </FormDialog>
  );
};
