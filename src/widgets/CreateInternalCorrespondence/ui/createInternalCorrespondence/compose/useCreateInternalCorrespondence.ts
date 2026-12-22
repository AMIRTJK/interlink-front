import { useLocation, useNavigate } from "react-router-dom";

import type { ICorrespondenceDetails } from "@entities/correspondence";

import { useDraftMutations } from "../useDraftMutations";

import { useActiveVersion } from "./useActiveVersion";
import { useApprovalWorkflow } from "./useApprovalWorkflow";
import { useAuthorshipView } from "./useAuthorshipView";
import { useCompareCanvasSync } from "./useCompareCanvasSync";
import { useComposeDialogs } from "./useComposeDialogs";
import { useComposePrefills } from "./useComposePrefills";
import { useComposeRefs } from "./useComposeRefs";
import { useComposeSender } from "./useComposeSender";
import { useComposeSource } from "./useComposeSource";
import { useDocumentAccess } from "./useDocumentAccess";
import { useDocumentData } from "./useDocumentData";
import { useEditorCore } from "./useEditorCore";
import { useEditorDocState } from "./useEditorDocState";
import { useEditorPages } from "./useEditorPages";
import { useEditorPagination } from "./useEditorPagination";
import { useEditorScrollFollow } from "./useEditorScrollFollow";
import { useEditorTools } from "./useEditorTools";
import { useForwardQuoteSync } from "./useForwardQuoteSync";
import { useIncomingLettersAttach } from "./useIncomingLettersAttach";
import { useLetterDraftState } from "./useLetterDraftState";
import { useLetterMeta } from "./useLetterMeta";
import { usePageLayout } from "./usePageLayout";
import { useRecipients } from "./useRecipients";
import { useSaveDraftClick } from "./useSaveDraftClick";
import { useSideModes } from "./useSideModes";
import { useSidePanelsState } from "./useSidePanelsState";
import { useSignActions } from "./useSignActions";
import { useSignatureErrors } from "./useSignatureErrors";
import { useSignatureMutations } from "./useSignatureMutations";
import { useSigningState } from "./useSigningState";
import { useStampControls } from "./useStampControls";
import { useVersionAutoload } from "./useVersionAutoload";
import { useVersionSwitching } from "./useVersionSwitching";
import { useWorkflowMutations } from "./useWorkflowMutations";

interface IParams {
  id?: string | number;
  initialData?: ICorrespondenceDetails;
}

/**
 * Владелец состояния экрана создания письма. Порядок вызовов повторяет
 * исходный компонент: эффекты (и запросы) срабатывают в той же
 * последовательности — загрузка версии в холст, например, обязана идти после
 * синхронизации режима сравнения и префилла.
 */
export const useCreateInternalCorrespondence = ({ id, initialData }: IParams) => {
  const navigate = useNavigate();
  const location = useLocation();
  const source = useComposeSource({ location, initialData });
  const panels = useSidePanelsState();
  const dialogs = useComposeDialogs();
  const draft = useLetterDraftState();
  const signing = useSigningState();
  const doc = useEditorDocState();
  const layout = usePageLayout();
  const sender = useComposeSender({ initialData });
  const modes = useSideModes(source);
  const refs = useComposeRefs();

  useEditorScrollFollow({ id, ...refs, ...source, ...modes, ...doc, ...layout, ...panels });

  const recipients = useRecipients();
  const meta = useLetterMeta();
  const data = useDocumentData({ id });
  const active = useActiveVersion({ location, ...data, ...modes, ...signing, ...panels });
  const authorView = useAuthorshipView({ ...modes, ...data, ...active });

  useCompareCanvasSync({ ...modes, ...active, ...layout, ...refs, ...doc, ...authorView });

  const { saveDraft, isSaving } = useDraftMutations({
    id,
    navigate,
    locationState: location.state,
    ...draft,
    ...data,
    ...active,
  });
  const mutations = useWorkflowMutations({ id, ...data, ...signing, ...dialogs });
  const access = useDocumentAccess({ id, initialData, ...data, ...active });

  useComposePrefills({
    id,
    initialData,
    location,
    ...draft,
    ...doc,
    ...refs,
    ...layout,
    ...meta,
    ...recipients,
    ...signing,
    ...sender,
    ...source,
    ...data,
  });

  const core = useEditorCore({ ...refs, ...layout, ...doc, ...authorView });
  const tools = useEditorTools({ ...refs, ...core, ...layout, ...doc });

  useEditorPagination({ ...refs, ...core, ...doc, ...layout });

  const sigErrors = useSignatureErrors({ id, ...data, ...active, ...access, ...signing });
  const sigMutations = useSignatureMutations({
    id,
    saveDraft,
    ...sigErrors,
    ...dialogs,
    ...data,
    ...refs,
    ...signing,
    ...doc,
    ...core,
    ...draft,
    ...layout,
    ...recipients,
    ...meta,
    ...source,
  });
  const signActions = useSignActions({
    id,
    ...active,
    ...sigMutations,
    ...sender,
    ...signing,
    ...access,
    ...authorView,
  });
  const approval = useApprovalWorkflow({ id, ...signing, ...active, ...access, ...data });
  const pages = useEditorPages({ ...refs, ...layout, ...signing });
  const { onSaveClick } = useSaveDraftClick({
    saveDraft,
    ...doc,
    ...core,
    ...draft,
    ...layout,
    ...recipients,
    ...signing,
    ...meta,
    ...source,
  });
  const versionSwitch = useVersionSwitching({
    ...data,
    ...modes,
    ...active,
    ...refs,
    ...layout,
    ...doc,
    ...authorView,
    ...signing,
    ...core,
  });
  const incoming = useIncomingLettersAttach({ id, ...mutations });
  const stamp = useStampControls({
    ...authorView,
    ...signing,
    ...refs,
    ...layout,
    ...doc,
    ...access,
  });

  useForwardQuoteSync({ ...source, ...access, ...refs, ...modes, ...doc, ...core });
  useVersionAutoload({
    locationState: location.state,
    ...data,
    ...active,
    ...layout,
    ...refs,
    ...doc,
    ...authorView,
    ...core,
    ...modes,
  });

  return {
    id,
    initialData,
    ...source,
    ...panels,
    ...dialogs,
    ...draft,
    ...signing,
    ...doc,
    ...layout,
    ...sender,
    ...modes,
    ...refs,
    ...recipients,
    ...meta,
    ...data,
    ...active,
    ...authorView,
    isSaving,
    ...mutations,
    ...access,
    ...core,
    ...tools,
    ...sigMutations,
    ...signActions,
    ...approval,
    ...pages,
    onSaveClick,
    ...versionSwitch,
    ...incoming,
    ...stamp,
  };
};

export type TComposeVm = ReturnType<typeof useCreateInternalCorrespondence>;
