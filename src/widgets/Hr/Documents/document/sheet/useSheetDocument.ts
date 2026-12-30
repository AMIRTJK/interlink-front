import { useContext, useRef, useState } from "react";
import { toast } from "@shared/lib/toast";
import type { IA4EditorHandle } from "../../../A4Editor";
import type { IBlank } from "../../../Settings/blanks/model";
import type { TRequisiteValues } from "../../../Settings/organization/requisitesContext";
import { useSheetMutations } from "../../api";
import type { IDocumentContent, ISheetRecord, TDocumentStatus } from "../../model";
import { SheetStoreContext } from "../../store";
import { isSameContent } from "../lib";
import { CHANGED_ELSEWHERE_TEXT, EMPTY_CONTENT } from "../model";
import { useDraftBackup } from "./useDraftBackup";

/** Чем сопровождают смену статуса: причина отмены или сведения о подписи. */
export interface IMoveDetails {
  reason?: string;
  signer?: string;
  signedOn?: string;
}

interface IParams {
  document: ISheetRecord;
  blanks: IBlank[];
  /** `null` — сервер реквизиты не отдал, фиксировать при подписании нечего. */
  requisites: TRequisiteValues | null;
  onRefresh: () => void;
}

/** Правка листа: сохранение, смена статуса и расхождение с другой вкладкой. */
export const useSheetDocument = ({ document, blanks, requisites, onRefresh }: IParams) => {
  const { id, status } = document;
  const { repository, texts } = useContext(SheetStoreContext);
  const editorRef = useRef<IA4EditorHandle>(null);
  const { saveContent, changeStatus } = useSheetMutations();
  const draft = useDraftBackup(document);

  const stored = document.content ?? EMPTY_CONTENT;
  /** Текст, с которого начали правку. */
  const [base, setBase] = useState(stored);
  const [editorKey, setEditorKey] = useState(0);
  const [isDirty, setIsDirty] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const openStored = () => {
    setBase(stored);
    setIsDirty(false);
    setEditorKey((key) => key + 1);
  };

  const isChangedElsewhere = !isBusy && !isSameContent(stored, base);
  // Своих правок нет — свежий текст из другой вкладки показываем сразу.
  if (isChangedElsewhere && !isDirty) openStored();

  /**
   * Документ из хранилища перед записью. Файлы и срок тоже двигают ревизию, поэтому
   * сверяем сам текст: иначе загруженный скан выглядел бы чужой правкой.
   */
  const readFresh = async (expected: IDocumentContent) => {
    const fresh = await repository.get(id).catch(() => null);
    if (fresh && isSameContent(fresh.content ?? EMPTY_CONTENT, expected)) return fresh;
    toast.error(fresh ? CHANGED_ELSEWHERE_TEXT : "Не удалось прочитать сохранённый текст");
    onRefresh();
    return null;
  };

  const writeContent = async () => {
    const content = editorRef.current?.getContent();
    if (!content) return null;
    const fresh = await readFresh(base);
    if (!fresh) return null;
    const next = await saveContent(id, fresh.revision, content).catch(() => null);
    if (!next) return null;
    editorRef.current?.markSaved(content);
    setBase(content);
    return next;
  };

  const save = async () => {
    if (isBusy || !isDirty || status !== "draft") return false;
    setIsBusy(true);
    const next = await writeContent();
    setIsBusy(false);
    if (next) toast.success(texts.saved);
    return next !== null;
  };

  /** Несохранённый текст сначала становится версией: на подпись уходит то, что на экране. */
  const moveTo = async (target: TDocumentStatus, details: IMoveDetails = {}) => {
    if (isBusy) return false;
    setIsBusy(true);
    const current = isDirty && status === "draft" ? await writeContent() : await readFresh(base);
    const blankId = current?.content?.blankId;
    const moved =
      current &&
      (await changeStatus(id, current.revision, {
        ...details,
        status: target,
        blank: blanks.find((blank) => blank.id === blankId) ?? null,
        requisites,
      }).catch(() => null));
    setIsBusy(false);
    return Boolean(moved);
  };

  const handleChange = (content: IDocumentContent, isChanged: boolean) => {
    setIsDirty(isChanged);
    draft.note(content, isChanged);
  };

  return {
    editorRef,
    editorKey,
    initialContent: base,
    isDirty,
    isBusy,
    isChangedElsewhere: isChangedElsewhere && isDirty,
    draft,
    save,
    moveTo,
    handleChange,
    openStored,
    /** Оставить свои правки: они лягут новой версией поверх чужой. */
    keepMine: () => {
      editorRef.current?.markSaved(stored);
      setBase(stored);
    },
    reset: () => editorRef.current?.reset(),
    putContent: (content: IDocumentContent) => editorRef.current?.setContent(content),
    print: () => editorRef.current?.print(),
  };
};
