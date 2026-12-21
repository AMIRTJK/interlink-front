import * as React from "react";
import type { IBatchGlobal } from "../../model/types";
import { getCurrentChairmanIds } from "./protocolPayloads";
import { toLocalDateInput } from "../../lib/helpers";

export function useProtocolSignersState() {
  const [batchGlobal, setBatchGlobal] = React.useState<IBatchGlobal>({
    chairmanId: "",
    chairmanIds: [],
    participants: [],
    date: toLocalDateInput(),
    number: "",
  });
  const [participantsQuery, setParticipantsQuery] = React.useState("");
  const [participantsOpen, setParticipantsOpen] = React.useState(false);
  const [chairmanSelectOpen, setChairmanSelectOpen] = React.useState(false);
  const [secretaryId, setSecretaryId] = React.useState<string>("");
  const [secretaryIds, setSecretaryIds] = React.useState<string[]>([]);
  const [secretaryAdding, setSecretaryAdding] = React.useState(false);
  const [secretaryQuery, setSecretaryQuery] = React.useState("");
  const [secretaryOpen, setSecretaryOpen] = React.useState(false);
  const [chairmanSigned, setChairmanSigned] = React.useState<string | null>(null);
  const [secretarySigned, setSecretarySigned] = React.useState<string | null>(null);

  const toggleChairman = (id: string) => {
    setBatchGlobal((prev) => {
      const current = getCurrentChairmanIds(prev);
      const next = current.includes(id)
        ? current.filter((c) => c !== id)
        : [...current, id];
      return {
        ...prev,
        chairmanId: next[0] || "",
        chairmanIds: next,
      };
    });
  };

  const removeChairman = (id: string) => {
    setBatchGlobal((prev) => {
      const current = getCurrentChairmanIds(prev);
      const next = current.filter((c) => c !== id);
      return {
        ...prev,
        chairmanId: next[0] || "",
        chairmanIds: next,
      };
    });
  };

  // Апдейтер state должен быть чистым (в StrictMode React вызывает его дважды),
  // поэтому следующий список считаем от текущего значения и ставим оба состояния.
  const toggleSecretary = (id: string) => {
    const next = secretaryIds.includes(id)
      ? secretaryIds.filter((s) => s !== id)
      : [...secretaryIds, id];
    setSecretaryIds(next);
    setSecretaryId(next[0] || "");
    setSecretaryQuery("");
  };

  const removeSecretary = (id: string) => {
    const next = secretaryIds.filter((s) => s !== id);
    setSecretaryIds(next);
    setSecretaryId(next[0] || "");
  };

  const toggleParticipant = (id: string) => {
    setBatchGlobal((prev) => ({
      ...prev,
      participants: prev.participants.includes(id)
        ? prev.participants.filter((p) => p !== id)
        : [...prev.participants, id],
    }));
    setParticipantsQuery("");
  };

  return {
    batchGlobal,
    setBatchGlobal,
    participantsQuery,
    setParticipantsQuery,
    participantsOpen,
    setParticipantsOpen,
    chairmanSelectOpen,
    setChairmanSelectOpen,
    toggleChairman,
    removeChairman,
    secretaryId,
    setSecretaryId,
    secretaryIds,
    setSecretaryIds,
    toggleSecretary,
    removeSecretary,
    secretaryAdding,
    setSecretaryAdding,
    secretaryQuery,
    setSecretaryQuery,
    secretaryOpen,
    setSecretaryOpen,
    chairmanSigned,
    setChairmanSigned,
    secretarySigned,
    setSecretarySigned,
    toggleParticipant,
  };
}
