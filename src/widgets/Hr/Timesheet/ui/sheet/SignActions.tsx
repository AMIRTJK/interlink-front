import { useState } from "react";
import { Button, Input } from "antd";
import { Check, Send, Undo2 } from "lucide-react";
import { COMMON_TEXTS } from "@shared/config";
import { cn } from "@shared/lib";
import { showNotReady, type TPeriod } from "../../lib";
import type { ISignature, ITimesheet } from "../../model";
import { LINE, MUTED, TEXT } from "../common/classes";

interface IProps {
  period: TPeriod;
  sheet: ITimesheet;
  signatures: ISignature[];
  /** Сколько табелей подразделений ещё не подписано; у обычного табеля — 0. */
  unitsLeft: number;
}

const MAX_SIGNER_LENGTH = 200;
const MAX_NOTE_LENGTH = 1000;

export const SignActions = ({ period, sheet, signatures, unitsLeft }: IProps) => {
  const [signer, setSigner] = useState("");
  const [note, setNote] = useState("");
  const [isReturning, setIsReturning] = useState(false);
  const isDraft = sheet.status === "draft" || sheet.status === null;
  const nextRole = signatures.find((step) => !step.signedAt)?.roleTitle;

  // Подписанный табель можно вернуть, пока сводный за месяц не отправлен.
  const canReturn =
    sheet.status === "submitted" ||
    (sheet.status === "approved" && sheet.kind === "unit" && period.summary.status === "draft");

  if (sheet.status === "approved" && !canReturn) {
    return (
      <p className={cn("mt-5 text-sm", MUTED)}>
        {sheet.kind === "summary"
          ? "Месяц закрыт: сводный табель утверждён."
          : "Табель подписан и вошёл в сводный табель месяца."}
      </p>
    );
  }

  return (
    <div className={cn("mt-5 rounded-2xl border bg-zinc-500/5 p-4", LINE, TEXT)}>
      {sheet.status !== "approved" && (
        <>
          <p className="text-sm font-semibold">
            {isDraft ? "Кто отправляет" : "Кто подписывает"}
            {nextRole && `: ${nextRole}`}
          </p>
          {isDraft && unitsLeft > 0 ? (
            <p className={cn("mt-2 text-sm", MUTED)}>
              Осталось подписать табелей подразделений: {unitsLeft}. После этого сводный табель можно
              отправить на утверждение.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              <Input
                className="h-10 min-w-0 flex-1 basis-64"
                aria-label={isDraft ? "Кто отправляет" : "Кто подписывает"}
                placeholder="Фамилия Имя Отчество"
                maxLength={MAX_SIGNER_LENGTH}
                value={signer}
                onChange={(event) => setSigner(event.target.value)}
              />
              <Button
                type="primary"
                className="h-10!"
                icon={isDraft ? <Send className="size-4" /> : <Check className="size-4" />}
                onClick={() => showNotReady(isDraft ? "Отправка табеля" : "Подпись табеля")}
              >
                {isDraft ? "Отправить на подтверждение" : "Подписать"}
              </Button>
            </div>
          )}
        </>
      )}
      {canReturn && !isReturning && (
        <Button
          type="text"
          className="mt-3"
          icon={<Undo2 className="size-4" />}
          onClick={() => setIsReturning(true)}
        >
          Вернуть на доработку
        </Button>
      )}
      {canReturn && isReturning && (
        <div className="mt-3 grid gap-2">
          <p className="text-sm font-medium">Причина возврата</p>
          <Input.TextArea
            aria-label="Причина возврата"
            placeholder="Что нужно исправить"
            maxLength={MAX_NOTE_LENGTH}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={!note.trim()}
              icon={<Undo2 className="size-4" />}
              onClick={() => showNotReady("Возврат табеля")}
            >
              Вернуть
            </Button>
            <Button type="text" onClick={() => setIsReturning(false)}>
              {COMMON_TEXTS.cancel}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
