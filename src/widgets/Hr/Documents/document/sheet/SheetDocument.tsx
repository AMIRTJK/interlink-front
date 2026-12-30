import { useEffect, useEffectEvent } from "react";
import { AnimatePresence } from "framer-motion";
import { cn } from "@shared/lib";
import { A4Editor } from "../../../A4Editor";
import { NoBackendNote } from "../../../common";
import { formatDate } from "../../../EmployeePage/lib";
import { RequisitesContext } from "../../../Settings/organization/requisitesContext";
import { useHrSettingsStorage } from "../../../Settings/storage";
import { DOCUMENT_STATUS_META, NO_NUMBER, type ILocalDocument } from "../../model";
import { useFileDrop } from "../files/useFileDrop";
import { useFileUploads } from "../files/useFileUploads";
import { formatMoment } from "../lib";
import { DocumentPanel } from "../panel/DocumentPanel";
import { DocumentHeader } from "../ui/DocumentHeader";
import { StatusChip } from "../ui/StatusChip";
import { LeaveDialog } from "./LeaveDialog";
import { SaveState } from "./SaveState";
import { SheetActions } from "./SheetActions";
import { SheetNotice } from "./SheetNotice";
import { useDocumentRequisites } from "./useDocumentRequisites";
import { useLeaveGuard } from "./useLeaveGuard";
import { usePanelPosition } from "./usePanelPosition";
import { useSheetDocument } from "./useSheetDocument";

interface IProps {
  document: ILocalDocument;
  employeeName: string;
  organizationId: number | null | undefined;
  onRefresh: () => void;
}

/** Документ с текстом: лист A4, статус, файлы и версии. */
export const SheetDocument = ({ document, employeeName, organizationId, onRefresh }: IProps) => {
  const status = document.status ?? "draft";
  const isDraft = status === "draft";
  const isSigned = document.history.some((event) => event.status === "signed");

  const { blanks, organization } = useHrSettingsStorage();
  const { requisites, isLoaded } = useDocumentRequisites(organizationId, organization);
  const sheet = useSheetDocument({
    document,
    blanks,
    requisites: isLoaded ? requisites : null,
    onRefresh,
  });
  const { isDirty, isBusy, draft } = sheet;
  const guard = useLeaveGuard(isDirty);
  const { position, choose, isNarrow } = usePanelPosition();
  const uploads = useFileUploads(document);
  const { isOver, dropProps } = useFileDrop(uploads.canAdd, uploads.add);

  const usedBlankId = document.content?.blankId;
  const availableBlanks = blanks.filter(({ id, isActive }) => isActive || id === usedBlankId);

  const handleSaveKey = useEffectEvent((event: KeyboardEvent) => {
    // По коду клавиши: в русской раскладке это «Ы».
    if (event.code !== "KeyS" || !(event.ctrlKey || event.metaKey) || event.altKey) return;
    event.preventDefault();
    if (!event.repeat) void sheet.save();
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleSaveKey(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const handleRestoreDraft = () => {
    if (draft.offer) sheet.putContent(draft.offer.content);
    draft.closeOffer();
  };
  const handleSaveAndLeave = async () => {
    if (await sheet.save()) guard.leave();
    else guard.stay();
  };
  const handleDiscardAndLeave = () => {
    draft.discard();
    guard.leave();
  };

  return (
    <div className="space-y-4 py-2">
      <DocumentHeader
        employeeId={document.employeeId}
        eyebrow="Редактор документа"
        title={document.title}
        details={[
          document.number ? `${document.number} (временный номер)` : NO_NUMBER,
          employeeName,
          formatDate(document.createdAt),
        ]}
        chips={<StatusChip status={status} />}
        actions={
          <SheetActions
            position={position}
            onPositionChange={isNarrow ? undefined : choose}
            onPrint={sheet.print}
            onSave={isDraft ? () => void sheet.save() : undefined}
            isDirty={isDirty}
            isBusy={isBusy}
          />
        }
      />
      <NoBackendNote>
        Текст, версии, статусы и файлы документа хранятся только в этом браузере.
      </NoBackendNote>

      {isDraft && draft.offer && (
        <SheetNotice
          actions={[
            { label: "Вернуть правки", onClick: handleRestoreDraft },
            { label: "Удалить их", onClick: draft.declineOffer },
          ]}
        >
          В прошлый раз остались несохранённые правки от {formatMoment(draft.offer.savedAt)}.
        </SheetNotice>
      )}
      {isDirty && !isDraft && (
        <SheetNotice actions={[{ label: "Убрать мои правки", onClick: sheet.openStored }]}>
          Документ перевели в статус «{DOCUMENT_STATUS_META[status].label}» в другой вкладке.
          Сохранить ваши правки уже нельзя.
        </SheetNotice>
      )}
      {sheet.isChangedElsewhere && isDraft && (
        <SheetNotice
          actions={[
            { label: "Открыть свежий текст", onClick: sheet.openStored },
            { label: "Оставить мой", onClick: sheet.keepMine },
          ]}
        >
          Документ изменили в другой вкладке. Ваши правки пока не сохранены.
        </SheetNotice>
      )}

      <section
        {...dropProps}
        aria-label="Документ"
        className={cn("rounded-3xl", isOver && "outline-2 outline-dashed outline-th-accent-500")}
      >
        <RequisitesContext value={document.requisitesSnapshot ?? requisites}>
          <A4Editor
            key={sheet.editorKey}
            ref={sheet.editorRef}
            initialContent={sheet.initialContent}
            isReadOnly={!isDraft}
            readOnlyText={DOCUMENT_STATUS_META[status].hint}
            blanks={availableBlanks}
            blankSnapshot={isSigned ? document.blankSnapshot : undefined}
            onChange={sheet.handleChange}
            toolbarEnd={
              isDraft && <SaveState isDirty={isDirty} isBusy={isBusy} onReset={sheet.reset} />
            }
            panelPosition={position}
            panel={
              <DocumentPanel
                document={document}
                status={status}
                uploads={uploads}
                isWide={position === "top" || position === "bottom"}
                isDirty={isDirty}
                isBusy={isBusy}
                onMove={sheet.moveTo}
                onRestore={sheet.putContent}
              />
            }
          />
        </RequisitesContext>
      </section>

      <AnimatePresence>
        {guard.isAsking && (
          <LeaveDialog
            key="leave"
            isBusy={isBusy}
            onSave={isDraft ? () => void handleSaveAndLeave() : undefined}
            onDiscard={handleDiscardAndLeave}
            onClose={guard.stay}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
