import { motion, AnimatePresence } from "framer-motion";
import type { RegistryItem } from "../types";
import {
  INBOX_DOC_TYPES,
  INBOX_DOC_TYPE_STYLE,
  OUTBOX_STATUS_LABEL,
  OUTBOX_STATUS_STYLE,
} from "../lib/constants";
import {
  buildFallbackCertSerial,
  buildFallbackCertValidity,
  formatDSStampDate,
} from "../lib/utils";
import { OrgStructureModal } from "./OrgStructureModal";
import { DSStampAppendix } from "./DSStampAppendix";
import { INBOX_STATUS_STYLE } from "./documentDrawer/model";
import { useDrawerVisaState } from "./documentDrawer/useDrawerVisaState";
import { DrawerHeader } from "./documentDrawer/DrawerHeader";
import { DrawerDetailsBlock } from "./documentDrawer/DrawerDetailsBlock";
import { DrawerVisaBlock } from "./documentDrawer/DrawerVisaBlock";
import { DrawerDocumentPaper } from "./documentDrawer/DrawerDocumentPaper";

export const DocumentDrawer = ({
  item,
  isOutbox,
  onClose,
}: {
  item: RegistryItem;
  isOutbox: boolean;
  onClose: () => void;
}) => {
  const docType = INBOX_DOC_TYPES[item.id] ?? "Дархост";
  const docTypeStyle =
    INBOX_DOC_TYPE_STYLE[docType] ??
    "bg-slate-50 text-slate-700 border-slate-200 dark:bg-th-base dark:text-slate-200 dark:border-th-high";
  const statusStyle = isOutbox
    ? OUTBOX_STATUS_STYLE[item.status]
    : INBOX_STATUS_STYLE[item.status];
  const statusLabel = isOutbox ? OUTBOX_STATUS_LABEL[item.status] : item.status;
  const visa = useDrawerVisaState(item);
  const { selectedExecutor, setSelectedExecutor, showOrgStructure, setShowOrgStructure, showDSStampAppendix, setShowDSStampAppendix } = visa;

  return (
    <AnimatePresence>
      <motion.div
        key="drawer-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-th-base/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        key="drawer-panel"
        initial={{ opacity: 0, scale: 0.97, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 16 }}
        transition={{ duration: 0.26, ease: [0.32, 0.72, 0, 1] }}
        className="fixed inset-4 z-50 bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 dark:bg-th-raised dark:border-th-high"
        onClick={(e) => e.stopPropagation()}
      >
        <DrawerHeader item={item} onClose={onClose} />
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <aside className="w-72 flex-shrink-0 border-r border-slate-100 overflow-y-auto bg-slate-50/60 flex flex-col dark:border-th-high dark:bg-th-base/60">
            <div className="p-5 space-y-3">
              <DrawerDetailsBlock
                item={item}
                docType={docType}
                docTypeStyle={docTypeStyle}
                statusStyle={statusStyle}
                statusLabel={statusLabel}
              />

              <DrawerVisaBlock visa={visa} />
            </div>
          </aside>

          <div className="flex-1 overflow-auto bg-[#E8EAED] dark:bg-th-deep flex items-start justify-center py-8 px-8">
            <DrawerDocumentPaper item={item} />
          </div>
        </div>
      </motion.div>
      {showOrgStructure && (
        <OrgStructureModal
          onSelect={(node) => {
            setSelectedExecutor({
              id: node.id,
              name: node.name,
              org: node.position,
              initials: node.initials,
              color: node.color,
            });
            setShowOrgStructure(false);
          }}
          onClose={() => setShowOrgStructure(false)}
        />
      )}
      {showDSStampAppendix && (
        <DSStampAppendix
          signerName={selectedExecutor?.name ?? "Неизвестно"}
          signerInitials={selectedExecutor?.initials ?? "?"}
          signerColor={selectedExecutor?.color ?? "bg-slate-100 text-slate-700 dark:bg-th-high dark:text-slate-200"}
          certSerial={buildFallbackCertSerial(selectedExecutor?.initials)}
          signedAt={formatDSStampDate(item.date)}
          validUntil={buildFallbackCertValidity(item.date)}
          onClose={() => setShowDSStampAppendix(false)}
        />
      )}
    </AnimatePresence>
  );
};
