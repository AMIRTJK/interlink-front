import { Copy, Eye, Trash2 } from "lucide-react";
import { IconButton, SECONDARY_BUTTON_CLASS } from "../../common";
import type { IBlank } from "../model";

export interface IBlankHandlers {
  onSelect: (blank: IBlank) => void;
  onPreview: (blank: IBlank) => void;
  onEdit: (blank: IBlank) => void;
  onDuplicate: (blank: IBlank) => void;
  onDelete: (blank: IBlank) => void;
}

interface IProps extends IBlankHandlers {
  blank: IBlank;
}

export const BlankActions = ({ blank, onPreview, onEdit, onDuplicate, onDelete }: IProps) => (
  // Поверх растянутой кнопки выбора, иначе нажатия доставались бы ей.
  <div className="relative z-10 flex flex-wrap items-center gap-1.5">
    <button type="button" onClick={() => onPreview(blank)} className={SECONDARY_BUTTON_CLASS}>
      <Eye size={14} aria-hidden />
      Просмотр A4
    </button>
    <button type="button" onClick={() => onEdit(blank)} className={SECONDARY_BUTTON_CLASS}>
      Изменить
    </button>
    <div className="ml-auto flex">
      <IconButton
        label="Дублировать"
        icon={<Copy size={15} />}
        onClick={() => onDuplicate(blank)}
      />
      <IconButton
        label="Удалить"
        icon={<Trash2 size={15} />}
        onClick={() => onDelete(blank)}
        isDanger
      />
    </div>
  </div>
);
