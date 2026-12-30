import { useContext, useEffect, useEffectEvent, type ReactNode } from "react";
import { AnimatePresence } from "framer-motion";
import { cn } from "@shared/lib";
import { A4Editor } from "../../../A4Editor";
import { NoBackendNote } from "../../../common";
import { RequisitesContext } from "../../../Settings/organization/requisitesContext";
import { useHrSettingsStorage } from "../../../Settings/storage";
import type { ISheetRecord } from "../../model";
import { SheetStoreContext } from "../../store";
import { useFileDrop } from "../files/useFileDrop";
import { useFileUploads } from "../files/useFileUploads";
import { formatMoment } from "../lib";
import { DocumentPanel } from "../panel/DocumentPanel";
import { DocumentHeader, type IBackLink } from "../ui/DocumentHeader";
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
  document: ISheetRecord;
  back: IBackLink;
  eyebrow: string;
  /** Под названием: номер, сотрудник, дата. */
  details: string[];
  /** Что временное: текст после «Бэкенда пока нет». */
  note: string;
  organizationId: number | null | undefined;
  onRefresh: () => void;
  /** Кнопки раздела рядом с печатью. */
  headerActions?: ReactNode;
  /** Под действиями статуса: срок документа, исполнение приказа. */
  statusExtra?: ReactNode;
}

/** Экран листа A4: редактор, статус, файлы и версии. Раздел задаёт `SheetStoreContext`. */
export const SheetScreen = ({
  document,
  back,
  eyebrow,
  details,
  note,
  organizationId,
  onRefresh,
  headerActions,
  statusExtra,
}: IProps) => {
  const { statusMeta } = useContext(SheetStoreContext);
  const status = document.status ?? "draft";
  const isDraft = status === "draft";
  const isSigned = document.history.some((event) => event.status === "signed");

  const { blanks, organization } = useHrSettingsStorage();
  const { requisites, isLoaded } = useDocumentRequisites(organizationId, organization);
  // Разбираем сразу: рядом с ref линтер и компилятор считают ref'ом весь объект.
  const {
    editorRef,
    editorKey,
    initialContent,
    isDirty,
    isBusy,
    isChangedElsewhere,
    draft,
    save,
    moveTo,
    handleChange,
    openStored,
    keepMine,
    reset,
    putContent,
    print,
  } = useSheetDocument({
    document,
    blanks,
    requisites: isLoaded ? requisites : null,
    onRefresh,
  });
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
    if (!event.repeat) void save();
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleSaveKey(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const handleRestoreDraft = () => {
    if (draft.offer) putContent(draft.offer.content);
    draft.closeOffer();
  };
  const handleSaveAndLeave = async () => {
    if (await save()) guard.leave();
    else guard.stay();
  };
  const handleDiscardAndLeave = () => {
    draft.discard();
    guard.leave();
  };

  return (
    <div className="space-y-4 py-2">
      <DocumentHeader
        back={back}
        eyebrow={eyebrow}
        title={document.title}
        details={details}
        chips={<StatusChip status={status} />}
        actions={
          <SheetActions
            position={position}
            onPositionChange={isNarrow ? undefined : choose}
            onPrint={print}
            onSave={isDraft ? () => void save() : undefined}
            isDirty={isDirty}
            isBusy={isBusy}
          >
            {headerActions}
          </SheetActions>
        }
      />
      <NoBackendNote>{note}</NoBackendNote>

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
        <SheetNotice actions={[{ label: "Убрать мои правки", onClick: openStored }]}>
          В другой вкладке статус сменили на «{statusMeta[status].label}».
          Сохранить ваши правки уже нельзя.
        </SheetNotice>
      )}
      {isChangedElsewhere && isDraft && (
        <SheetNotice
          actions={[
            { label: "Открыть свежий текст", onClick: openStored },
            { label: "Оставить мой", onClick: keepMine },
          ]}
        >
          Текст изменили в другой вкладке. Ваши правки пока не сохранены.
        </SheetNotice>
      )}

      <section
        {...dropProps}
        aria-label="Лист и сведения"
        className={cn("rounded-3xl", isOver && "outline-2 outline-dashed outline-th-accent-500")}
      >
        <RequisitesContext value={document.requisitesSnapshot ?? requisites}>
          <A4Editor
            key={editorKey}
            ref={editorRef}
            initialContent={initialContent}
            isReadOnly={!isDraft}
            readOnlyText={statusMeta[status].hint}
            blanks={availableBlanks}
            blankSnapshot={isSigned ? document.blankSnapshot : undefined}
            onChange={handleChange}
            toolbarEnd={
              isDraft && <SaveState isDirty={isDirty} isBusy={isBusy} onReset={reset} />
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
                onMove={moveTo}
                onRestore={putContent}
                extra={statusExtra}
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
