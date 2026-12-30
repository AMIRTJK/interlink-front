import { useContext, useId, useState } from "react";
import dayjs from "dayjs";
import { FileCheck2 } from "lucide-react";
import { cn } from "@shared/lib";
import { FIELD_CLASS, LABEL_CLASS, TextField } from "../../../Settings/common";
import { RequisitesContext } from "../../../Settings/organization/requisitesContext";
import { REQUISITE_MAX } from "../../../Settings/organization/model";
import { SheetStoreContext } from "../../store";
import { ActionDialog } from "../ui/ActionDialog";

export interface ISigning {
  signer?: string;
  signedOn?: string;
}

interface IProps {
  isBusy: boolean;
  onConfirm: (signing: ISigning) => void;
  onClose: () => void;
}

const DAY_FORMAT = "YYYY-MM-DD";
/** Год без первых цифр поле считает верной датой, а подписанное уже не исправить. */
const MIN_DAY = "1900-01-01";

/** Отметка о подписании; у приказа спрашивает, кто и когда его подписал. */
export const SignDialog = ({ isBusy, onConfirm, onClose }: IProps) => {
  const id = useId();
  const { hasSigner, texts } = useContext(SheetStoreContext);
  const { head = "" } = useContext(RequisitesContext);
  const today = dayjs().format(DAY_FORMAT);
  const [signer, setSigner] = useState(head);
  const [signedOn, setSignedOn] = useState(today);
  const isDayValid = signedOn >= MIN_DAY && signedOn <= today;

  return (
    <ActionDialog
      title={texts.signTitle}
      text={texts.signText}
      confirmText="Отметить"
      icon={FileCheck2}
      isBusy={isBusy}
      isDisabled={hasSigner && (!signer.trim() || !isDayValid)}
      onConfirm={() => onConfirm(hasSigner ? { signer: signer.trim(), signedOn } : {})}
      onClose={onClose}
    >
      {hasSigner && (
        <div className="space-y-3">
          <TextField
            label="Кто подписал"
            value={signer}
            maxLength={REQUISITE_MAX}
            onChange={setSigner}
          />
          <div>
            <label htmlFor={id} className={LABEL_CLASS}>
              Дата подписания
            </label>
            <input
              id={id}
              type="date"
              min={MIN_DAY}
              max={today}
              value={signedOn}
              onChange={(event) => setSignedOn(event.target.value)}
              aria-invalid={!isDayValid}
              className={cn(FIELD_CLASS, "mt-1 h-9 dark:[color-scheme:dark]")}
            />
          </div>
        </div>
      )}
    </ActionDialog>
  );
};
