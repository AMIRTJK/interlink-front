import { useState, type FormEvent } from "react";
import { Button } from "antd";
import { Plus } from "lucide-react";
import { COMMON_TEXTS } from "@shared/config";
import type { IEmployee } from "../../../model";
import type { IUnit, TUnitKind } from "../model";
import { CreateFields } from "./CreateFields";
import { FormDialog } from "../../../../Form";
import { getCreateError, type ICreateDraft, type TCreateError } from "./createModel";

interface IProps {
  kind: TUnitKind;
  parentId: string | null;
  units: IUnit[];
  people: IEmployee[];
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (draft: ICreateDraft) => void;
}

export const CreateDialog = ({ kind, parentId, units, people, isSaving, ...props }: IProps) => {
  const [draft, setDraft] = useState<ICreateDraft>({
    kind,
    parentId,
    name: "",
    headId: null,
    headName: "",
    planned: "0",
    note: "",
  });
  const [error, setError] = useState<TCreateError | null>(null);

  const handleChange = (patch: Partial<ICreateDraft>) => {
    setError(null);
    setDraft((current) => ({ ...current, ...patch }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const message = getCreateError(draft);
    setError(message);
    if (!message) props.onSubmit(draft);
  };

  return (
    <FormDialog
      title="Новый элемент структуры"
      description="Выберите тип и кому он подчиняется — линия на схеме появится сама."
      onClose={props.onClose}
    >
      <form className="grid gap-5" onSubmit={handleSubmit}>
        <CreateFields
          draft={draft}
          error={error}
          onChange={handleChange}
          units={units}
          people={people}
        />
        <div className="flex flex-wrap justify-end gap-2">
          <Button onClick={props.onClose}>{COMMON_TEXTS.cancel}</Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={isSaving}
            icon={<Plus className="size-4" />}
          >
            Добавить
          </Button>
        </div>
      </form>
    </FormDialog>
  );
};
