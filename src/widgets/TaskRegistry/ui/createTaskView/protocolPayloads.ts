import type {
  BatchRow,
  IBatchGlobal,
  SubRow,
  TaskPayload,
} from "../../model/types";
import { toAssigneeIds } from "./createTaskViewModel";

export const MAX_BATCH_ROWS = 20;

export const createEmptyBatchRow = (id: number): BatchRow => ({
  id,
  title: "",
  priority: "medium",
  status: "new",
  assigneeId: "",
  assigneeIds: [],
});

export const getCurrentChairmanIds = (prev: IBatchGlobal): string[] =>
  prev.chairmanIds && prev.chairmanIds.length > 0
    ? prev.chairmanIds
    : prev.chairmanId
    ? [prev.chairmanId]
    : [];

export const buildProtocolPayloads = (
  filledRows: BatchRow[],
  subRowsMap: Record<number, SubRow[]>,
  batchGlobal: IBatchGlobal,
): TaskPayload[] => {
  const protocolTag = batchGlobal.number.trim()
    ? `протокол №${batchGlobal.number.trim()}`
    : "протокол";
  return filledRows.map((row) => {
    const subs = (subRowsMap[row.id] || [])
      .map((s) => s.title.trim())
      .filter(Boolean);
    const description = subs.length
      ? `Подпункты:\n${subs.map((s) => `• ${s}`).join("\n")}`
      : "";
    const rowAssignees =
      row.assigneeIds && row.assigneeIds.length > 0
        ? row.assigneeIds
        : row.assigneeId
        ? [row.assigneeId]
        : [];
    return {
      title: row.title.trim(),
      description,
      status: row.status,
      priority: row.priority,
      due_date: batchGlobal.date || null,
      tags: ["протокол", protocolTag].filter(
        (t, i, arr) => arr.indexOf(t) === i,
      ),
      progress: 0,
      assignees: toAssigneeIds(rowAssignees),
    };
  });
};
