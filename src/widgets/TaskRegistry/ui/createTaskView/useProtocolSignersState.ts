import * as React from "react";
import type { IBatchGlobal } from "../../model/types";
import { getCurrentChairmanIds } from "./protocolPayloads";

export function useProtocolSignersState() {
  const [batchGlobal, setBatchGlobal] = React.useState<IBatchGlobal>({
    chairmanId: "",
    chairmanIds: [],
    participants: [],
    date: new Date().toISOString().split("T")[0],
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

  const toggleSecretary = (id: string) => {
    setSecretaryIds((prev) => {
      const next = prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id];
      setSecretaryId(next[0] || "");
      return next;
    });
    setSecretaryQuery("");
  };

  const removeSecretary = (id: string) => {
    setSecretaryIds((prev) => {
      const next = prev.filter((s) => s !== id);
      setSecretaryId(next[0] || "");
      return next;
    });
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
