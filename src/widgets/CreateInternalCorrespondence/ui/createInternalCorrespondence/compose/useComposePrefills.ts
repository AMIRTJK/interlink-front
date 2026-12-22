import type { Location } from "react-router-dom";

import type { ICorrespondenceDetails } from "@entities/correspondence";

import { useComposeReplyPrefill } from "../useComposeReplyPrefill";
import { useLocationStatePrefill } from "../useLocationStatePrefill";
import { useSavedDocumentPrefill } from "../useSavedDocumentPrefill";
import { useWorkflowPrefill } from "../useWorkflowPrefill";

import type { TComposeRefs } from "./useComposeRefs";
import type { TComposeSender } from "./useComposeSender";
import type { TComposeSource } from "./useComposeSource";
import type { TDocumentData } from "./useDocumentData";
import type { TEditorDocState } from "./useEditorDocState";
import type { TLetterDraftState } from "./useLetterDraftState";
import type { TLetterMeta } from "./useLetterMeta";
import type { TPageLayout } from "./usePageLayout";
import type { TRecipients } from "./useRecipients";
import type { TSigningState } from "./useSigningState";

type TParams = {
  id?: string | number;
  initialData?: ICorrespondenceDetails;
  location: Pick<Location, "state">;
} & Pick<TLetterDraftState, "subject" | "setSubject" | "setAttachments"> &
  Pick<TEditorDocState, "editorContent" | "setEditorContent"> &
  Pick<TComposeRefs, "editorRef" | "composeAppliedRef"> &
  Pick<TPageLayout, "applyDocLayout"> &
  Pick<TLetterMeta, "setImportance" | "setLetterType"> &
  Pick<TRecipients, "setTo" | "setCc" | "setShowCcField"> &
  Pick<TSigningState, "setApprovers" | "setFinalSigner" | "setStampVisible"> &
  Pick<TComposeSender, "setDocCreator"> &
  Pick<TComposeSource, "composeMode" | "sourceLetter"> &
  Pick<TDocumentData, "rawWorkflowData">;

/** Начальное заполнение письма из navigate state, сохранённого документа и маршрута. */
export const useComposePrefills = ({
  id,
  initialData,
  location,
  subject,
  setSubject,
  setAttachments,
  editorContent,
  setEditorContent,
  editorRef,
  composeAppliedRef,
  applyDocLayout,
  setImportance,
  setLetterType,
  setTo,
  setCc,
  setShowCcField,
  setApprovers,
  setFinalSigner,
  setStampVisible,
  setDocCreator,
  composeMode,
  sourceLetter,
  rawWorkflowData,
}: TParams) => {
  useLocationStatePrefill({
    id,
    locationState: location.state,
    subject,
    editorContent,
    editorRef,
    applyDocLayout,
    setSubject,
    setEditorContent,
  });

  useSavedDocumentPrefill({
    id,
    initialData,
    setSubject,
    setImportance,
    setLetterType,
    setTo,
    setCc,
    setShowCcField,
    setApprovers,
    setAttachments,
    setDocCreator,
    setFinalSigner,
    setStampVisible,
  });

  useComposeReplyPrefill({
    composeMode,
    sourceLetter,
    composeAppliedRef,
    setSubject,
    setTo,
  });

  useWorkflowPrefill({
    rawWorkflowData,
    setApprovers,
    setFinalSigner,
    setStampVisible,
  });
};
