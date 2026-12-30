import { NoBackendNote } from "@shared/ui";
import type { IDuplicateMatch } from "../../duplicates";
import {
  OVERLAY_BODY_CLASS,
  OVERLAY_FOOTER_CLASS,
  OverlayDialog,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../overlay";
import { DuplicateCard } from "./DuplicateCard";

interface IProps {
  matches: IDuplicateMatch[];
  onBack: () => void;
  onCreate: () => void;
}

export const DuplicatesDialog = ({ matches, onBack, onCreate }: IProps) => (
  <OverlayDialog title="Возможно, такой сотрудник уже есть" onClose={onBack}>
    <div className={`${OVERLAY_BODY_CLASS} space-y-3`}>
      <ul className="space-y-2.5">
        {matches.map(({ user, reasons }) => (
          <DuplicateCard key={user.id} user={user} reasons={reasons} />
        ))}
      </ul>
      <NoBackendNote>
        Портал сравнивает данные с загруженным списком сотрудников, поэтому может найти не все
        совпадения.
      </NoBackendNote>
    </div>
    <div className={OVERLAY_FOOTER_CLASS}>
      <button type="button" onClick={onCreate} className={SECONDARY_BUTTON_CLASS}>
        Всё равно создать
      </button>
      <button type="button" onClick={onBack} className={PRIMARY_BUTTON_CLASS}>
        Вернуться к форме
      </button>
    </div>
  </OverlayDialog>
);
