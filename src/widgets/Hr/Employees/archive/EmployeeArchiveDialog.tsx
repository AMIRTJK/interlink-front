import { useId, useState, type FormEvent } from "react";
import { Archive } from "lucide-react";
import dayjs from "dayjs";
import { HrDialog, HrSelect, NoBackendNote } from "../../common";
import type { IEmployee } from "../model";
import type { IArchiveRecord } from "./archiveStorage";

interface IProps {
  employee: IEmployee;
  /** Вернёт `false`, если записать не удалось: окно остаётся открытым. */
  onConfirm: (record: IArchiveRecord) => boolean;
  onClose: () => void;
}

const REASONS = [
  "По собственному желанию",
  "По соглашению сторон",
  "Окончание срока договора",
  "Перевод в другую организацию",
  "Другая причина",
].map((value) => ({ value, label: value }));

const DEFAULT_REASON = REASONS[0]?.value ?? "";
const COMMENT_MAX = 500;

const FIELD_CLASS =
  "block w-full rounded-xl border border-zinc-300 bg-white px-[11px] text-sm text-slate-800 outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 focus:border-th-accent-500 focus:ring-2 focus:ring-th-accent-500/15 dark:border-th-high dark:bg-th-raised dark:text-slate-100 dark:[color-scheme:dark] dark:placeholder:text-slate-500";
const LABEL_CLASS = "mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300";

/** Увольнение: сотрудник уходит в архив, его данные и история остаются. */
export const EmployeeArchiveDialog = ({ employee, onConfirm, onClose }: IProps) => {
  const id = useId();
  const [date, setDate] = useState(() => dayjs().format("YYYY-MM-DD"));
  const [reason, setReason] = useState(DEFAULT_REASON);
  const [comment, setComment] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (date && onConfirm({ date, reason, comment: comment.trim() })) onClose();
  };

  return (
    <HrDialog label="Перенос сотрудника в архив" onClose={onClose} className="max-w-md">
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
        <div className="min-h-0 space-y-4 overflow-y-auto p-5">
          <div className="flex items-start gap-3 pr-8">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/35 dark:text-amber-300">
              <Archive size={18} aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold">Перенести в архив?</h2>
              <p className="mt-0.5 break-words text-xs leading-5 text-slate-500 dark:text-slate-400">
                {employee.fullName} уйдёт из общего списка. Карточка, документы, приказы и табели
                сохранятся, вернуть сотрудника можно в любой момент.
              </p>
            </div>
          </div>
          <div className="grid gap-3 min-[420px]:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor={`${id}-date`} className={`${LABEL_CLASS} min-h-5 leading-5`}>
                Дата увольнения
              </label>
              <input
                id={`${id}-date`}
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`${FIELD_CLASS} h-9`}
              />
            </div>
            <HrSelect label="Причина" value={reason} options={REASONS} onChange={setReason} />
          </div>
          <div>
            <label htmlFor={`${id}-comment`} className={LABEL_CLASS}>
              Комментарий
            </label>
            <textarea
              id={`${id}-comment`}
              value={comment}
              maxLength={COMMENT_MAX}
              rows={2}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Необязательно"
              className={`${FIELD_CLASS} min-h-16 resize-y py-2 leading-5`}
            />
          </div>
          <NoBackendNote>
            Архив виден только в этом браузере. Доступ сотрудника в систему не закрывается.
          </NoBackendNote>
        </div>
        <footer className="flex shrink-0 gap-3 border-t border-zinc-200 px-5 py-4 dark:border-th-high">
          <button
            type="button"
            onClick={onClose}
            className="h-10 flex-1 cursor-pointer rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 outline-th-accent-500 transition-colors hover:bg-slate-500/10 focus-visible:outline-2 dark:border-th-high dark:text-slate-300"
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={!date}
            className="h-10 flex-1 cursor-pointer rounded-xl bg-th-accent-600 px-4 text-sm font-semibold text-white outline-offset-2 outline-th-accent-500 transition-colors hover:bg-th-accent-700 focus-visible:outline-2 disabled:cursor-default disabled:opacity-50"
          >
            В архив
          </button>
        </footer>
      </form>
    </HrDialog>
  );
};
