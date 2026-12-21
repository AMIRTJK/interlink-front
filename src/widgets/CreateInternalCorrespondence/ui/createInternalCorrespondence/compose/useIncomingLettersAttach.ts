import { useState } from "react";

import type { TWorkflowMutations } from "./useWorkflowMutations";

type TParams = { id?: string | number } & Pick<TWorkflowMutations, "attachIncoming">;

/** Входящие письма, отобранные для прикрепления к документу. */
export const useIncomingLettersAttach = ({ id, attachIncoming }: TParams) => {
  const [attachedIncomingLetters, setAttachedIncomingLetters] = useState<any[]>(
    [],
  );
  const [showIncomingSearch, setShowIncomingSearch] = useState(false);
  const [incomingLetterSearch, setIncomingLetterSearch] = useState("");

  const addIncomingLetter = (letter: any) => {
    const alreadyAdded = attachedIncomingLetters.some(
      (l: any) => l.id === letter.id,
    );
    if (!alreadyAdded) {
      setAttachedIncomingLetters((prev) => [...prev, letter]);
    }
  };

  const removeIncomingLetter = (letterId: string | number) => {
    setAttachedIncomingLetters((prev) =>
      prev.filter((l: any) => l.id !== letterId),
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
    showIncomingSearch,
    setShowIncomingSearch,
    incomingLetterSearch,
    setIncomingLetterSearch,
    addIncomingLetter,
    removeIncomingLetter,
    handleAttachIncomingLetters,
  };
};
