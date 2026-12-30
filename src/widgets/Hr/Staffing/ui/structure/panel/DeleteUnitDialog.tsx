import { useState } from "react";
import { Button } from "antd";
import { COMMON_TEXTS } from "@shared/config";
import { FormDialog } from "../../../../Form";
import { showNotReady } from "../../../lib";
import type { IUnit } from "../model";

interface IProps {
  unit: IUnit;
  /** Должности, которые исчезнут вместе с элементом. */
  positionsCount: number;
  onClose: () => void;
  onDelete: () => Promise<unknown>;
}

export const DeleteUnitDialog = ({ unit, positionsCount, onClose, onDelete }: IProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const hasChildren = unit.children.length > 0;

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete();
    } catch {
      // Причину уже показал тост мутации.
    }
    onClose();
  };

  const description = [
    hasChildren
      ? `Ниже находится подчинённых элементов: ${unit.descendants}. Выберите, что сделать с ними.`
      : "Элемент исчезнет со схемы.",
    "Сотрудники и их карточки не удаляются.",
    ...(unit.dept && positionsCount > 0
      ? [`Отдел удалится во всех организациях, должностей в нём: ${positionsCount}.`]
      : []),
    ...(!unit.dept && positionsCount > 0 ? [`Должностей: ${positionsCount}.`] : []),
    "Действие необратимо.",
  ].join(" ");

  return (
    <FormDialog title={`Удалить «${unit.name}»?`} description={description} onClose={onClose}>
      <div className="grid gap-2">
        {hasChildren && (
          <Button
            className="h-auto! min-h-9 whitespace-normal!"
            disabled={isDeleting}
            onClick={() => showNotReady("Удаление с переносом подчинённых")}
          >
            Удалить, подчинённых поднять на уровень выше
          </Button>
        )}
        <Button danger type="primary" loading={isDeleting} onClick={() => void handleDelete()}>
          {hasChildren ? "Удалить вместе со всей веткой" : "Удалить"}
        </Button>
        <Button onClick={onClose}>{COMMON_TEXTS.cancel}</Button>
      </div>
    </FormDialog>
  );
};
