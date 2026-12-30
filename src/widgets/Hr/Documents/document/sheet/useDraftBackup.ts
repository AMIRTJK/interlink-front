import { useEffect, useRef, useState } from "react";
import type { IDocumentContent, ILocalDocument } from "../../model";
import { isSameContent } from "../lib";
import { readDraft, removeDraft, writeDraft } from "./draftStorage";

const WRITE_DELAY_MS = 500;

/** Копия несохранённых правок и предложение вернуть её при следующем открытии. */
export const useDraftBackup = ({ id, content: stored }: ILocalDocument) => {
  const [offer, setOffer] = useState(() => {
    const draft = readDraft(id);
    return draft && !isSameContent(draft.content, stored) ? draft : null;
  });
  const pendingRef = useRef<IDocumentContent | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hasEditsRef = useRef(false);

  useEffect(() => {
    // Уход со страницы раньше таймера не должен стоить последних слов.
    const flush = () => {
      clearTimeout(timerRef.current);
      if (pendingRef.current) writeDraft(id, pendingRef.current);
      pendingRef.current = null;
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [id]);

  const discard = () => {
    clearTimeout(timerRef.current);
    pendingRef.current = null;
    hasEditsRef.current = false;
    removeDraft(id);
  };

  const note = (content: IDocumentContent, isDirty: boolean) => {
    if (!isDirty) {
      // Только что открытый лист тоже «чистый»: прежний черновик ещё не предложен.
      if (hasEditsRef.current) discard();
      return;
    }
    hasEditsRef.current = true;
    pendingRef.current = content;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (pendingRef.current) writeDraft(id, pendingRef.current);
      pendingRef.current = null;
    }, WRITE_DELAY_MS);
  };

  return {
    offer,
    closeOffer: () => setOffer(null),
    declineOffer: () => {
      setOffer(null);
      // Пока висело предложение, могли начать новые правки: их копию не трогаем.
      if (!hasEditsRef.current) removeDraft(id);
    },
    note,
    discard,
  };
};
