import * as React from "react";
import type { BatchRow, SubRow, TUpdateBatchRow } from "../../model/types";
import { MAX_BATCH_ROWS, createEmptyBatchRow } from "./protocolPayloads";

// Монотонный счётчик: исключает коллизии id при быстрых кликах в одну миллисекунду.
let nextAgendaItemId = 2;
const generateAgendaItemId = () => nextAgendaItemId++;

export function useProtocolAgendaState() {
  const [batchRows, setBatchRows] = React.useState<BatchRow[]>([
    createEmptyBatchRow(1),
  ]);
  const [subRowsMap, setSubRowsMap] = React.useState<Record<number, SubRow[]>>({});
  const [expandedRows, setExpandedRows] = React.useState<number[]>([]);

  const filledBatchCount = batchRows.filter((r) => r.title.trim() !== "").length;
  const addBatchRow = () => {
    if (batchRows.length < MAX_BATCH_ROWS) {
      setBatchRows((prev) => [...prev, createEmptyBatchRow(generateAgendaItemId())]);
    }
  };
  const removeBatchRow = (id: number) => {
    if (batchRows.length > 1) {
      setBatchRows((prev) => prev.filter((r) => r.id !== id));
    }
  };
  const updateBatchRow: TUpdateBatchRow = (id, field, value) => {
    setBatchRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    );
  };

  const toggleRowExpand = (id: number) => {
    setExpandedRows((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id],
    );
  };
  const addSubRow = (rowId: number) => {
    setSubRowsMap((prev) => ({
      ...prev,
      [rowId]: [
        ...(prev[rowId] || []),
        { id: generateAgendaItemId(), title: "" },
      ],
    }));
  };
  const updateSubRow = (rowId: number, subId: number, title: string) => {
    setSubRowsMap((prev) => ({
      ...prev,
      [rowId]: (prev[rowId] || []).map((s) => (s.id === subId ? { ...s, title } : s)),
    }));
  };
  const removeSubRow = (rowId: number, subId: number) => {
    setSubRowsMap((prev) => ({
      ...prev,
      [rowId]: (prev[rowId] || []).filter((s) => s.id !== subId),
    }));
  };

  return {
    batchRows,
    subRowsMap,
    expandedRows,
    filledBatchCount,
    addBatchRow,
    removeBatchRow,
    updateBatchRow,
    toggleRowExpand,
    addSubRow,
    updateSubRow,
    removeSubRow,
  };
}
