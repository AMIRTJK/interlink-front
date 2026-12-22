import { useState } from "react";

import type { IncomingLetterOption } from "../../../types";

import type { TWorkflowMutations } from "./useWorkflowMutations";

type TParams = { id?: string | number } & Pick<TWorkflowMutations, "attachIncoming">;

/** Входящие письма, отобранные для прикрепления к документу. */
export const useIncomingLettersAttach = ({ id, attachIncoming }: TParams) => {
  const [attachedIncomingLetters, setAttachedIncomingLetters] = useState<
    IncomingLetterOption[]
  >([]);

  const addIncomingLetter = (letter: IncomingLetterOption) => {
    const alreadyAdded = attachedIncomingLetters.some(
      (l) => l.id === letter.id,
    );
    if (!alreadyAdded) {
      setAttachedIncomingLetters((prev) => [...prev, letter]);
    }
  };

  const removeIncomingLetter = (letterId: string | number) => {
    setAttachedIncomingLetters((prev) =>
      prev.filter((l) => l.id !== letterId),
    );
  };

  const handleAttachIncomingLetters = () => {
    if (id && attachedIncomingLetters.length > 0) {
      attachedIncomingLetters.forEach((letter) => {
        attachIncoming({ incoming_id: letter.id });
      });
      setAttachedIncomingLetters([]);
    }
  };

  return {
    attachedIncomingLetters,
    addIncomingLetter,
    removeIncomingLetter,
    handleAttachIncomingLetters,
  };
};
