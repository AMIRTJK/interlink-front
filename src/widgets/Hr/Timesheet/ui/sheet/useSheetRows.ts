import { useEffect, useEffectEvent, useRef, useState } from "react";
import { dateKey, type IWorkCalendar } from "../../calendar";
import { buildChangedEntries, withEntries } from "../../marks";
import type { ITimesheetRow, IUserEntry } from "../../model";

type TDrafts = ReadonlyMap<string, IUserEntry>;

interface IParams {
  source: ITimesheetRow[];
  year: number;
  month: number;
  calendar: IWorkCalendar;
  isEditable: boolean;
  onSave: (entries: IUserEntry[]) => Promise<boolean>;
}

const getKey = (entry: IUserEntry) => `${entry.user_id}:${entry.work_date}`;

const toDrafts = (entries: IUserEntry[]): TDrafts =>
  new Map(entries.map((entry) => [getKey(entry), entry]));

/** Отметка видна сразу, а уходит на сервер, когда кисть отпустили: одно движение — один запрос. */
export const useSheetRows = ({ source, year, month, calendar, isEditable, onSave }: IParams) => {
  const [brush, setBrush] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<TDrafts>(new Map());
  const [pendingCount, setPendingCount] = useState(0);
  const stroke = useRef<Map<string, IUserEntry> | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const rows = source.map((row) => {
    const own = [...drafts.values()].filter((entry) => entry.user_id === row.employeeId);
    if (own.length === 0) return row;
    const entries = new Map([
      ...row.entries,
      ...own.map((entry) => [entry.work_date, entry] as const),
    ]);
    return withEntries(row, entries, year, month);
  });

  const addDrafts = (added: TDrafts) => setDrafts((current) => new Map([...current, ...added]));
  // День могли отметить заново, пока шёл запрос: убираем только то, что отправляли.
  const dropDrafts = (sent: TDrafts) =>
    setDrafts(
      (current) => new Map([...current].filter(([key, entry]) => sent.get(key) !== entry)),
    );

  const send = (batch: TDrafts) => {
    if (batch.size === 0) return Promise.resolve(true);
    setPendingCount((count) => count + 1);
    // Запросы идут по очереди, иначе ранняя отметка дня могла бы перезаписать позднюю.
    const request = queue.current
      .then(() => onSave([...batch.values()]))
      .then((isSaved) => {
        dropDrafts(batch);
        setPendingCount((count) => count - 1);
        return isSaved;
      });
    queue.current = request;
    return request;
  };

  const saveEntries = (entries: IUserEntry[]) => {
    const batch = toDrafts(entries);
    addDrafts(batch);
    return send(batch);
  };

  const paint = (rowId: string, index: number) => {
    const row = rows.find((item) => item.id === rowId);
    if (!isEditable || brush === null || !row || !stroke.current) return;
    if (stroke.current.has(`${row.employeeId}:${dateKey(year, month, index + 1)}`)) return;
    const marks = row.marks.map((mark, at) => (at === index ? brush : mark));
    const added = toDrafts(buildChangedEntries(row, marks, year, month, calendar));
    added.forEach((entry, key) => stroke.current?.set(key, entry));
    addDrafts(added);
  };

  const finishStroke = useEffectEvent((isCancelled: boolean) => {
    const batch = stroke.current;
    stroke.current = null;
    if (!batch) return;
    if (isCancelled) dropDrafts(batch);
    else void send(batch);
  });

  useEffect(() => {
    const handleUp = () => finishStroke(false);
    // На телефоне касание стало прокруткой: случайные отметки не сохраняем.
    const handleCancel = () => finishStroke(true);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);
    return () => {
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
    };
  }, []);

  return {
    rows,
    brush,
    setBrush,
    saveEntries,
    isSaving: pendingCount > 0,
    startPaint: (rowId: string, index: number) => {
      stroke.current = new Map();
      paint(rowId, index);
    },
    continuePaint: paint,
    /** Отметка с клавиатуры: событий указателя у неё нет. */
    markDay: (rowId: string, index: number) => {
      const row = rows.find((item) => item.id === rowId);
      if (!isEditable || brush === null || !row) return;
      const marks = row.marks.map((mark, at) => (at === index ? brush : mark));
      void saveEntries(buildChangedEntries(row, marks, year, month, calendar));
    },
  };
};

export type TSheetRows = ReturnType<typeof useSheetRows>;
