import { useCallback } from "react";
import { AnimatePresence } from "framer-motion";

import { AttachmentsField } from "../documentMeta/AttachmentsField";
import { ComposeDetailsModal } from "../documentMeta/ComposeDetailsModal";
import { ImportanceSelect } from "../documentMeta/ImportanceSelect";
import { LetterTypeSelect } from "../documentMeta/LetterTypeSelect";
import { RecipientField } from "../documentMeta/RecipientField";
import { useBlurCloseTimer } from "../documentMeta/useBlurCloseTimer";
import type { TComposeVm } from "../compose/useCreateInternalCorrespondence";

import { UserDropdown } from "./UserDropdown";

type TProps = Pick<
  TComposeVm,
  | "initialData"
  | "showDetails"
  | "setShowDetails"
  | "composeSenderName"
  | "composeSenderPhoto"
  | "composeDate"
  | "letterType"
  | "setLetterType"
  | "showLetterTypeDropdown"
  | "setShowLetterTypeDropdown"
  | "letterTypeOptions"
  | "importance"
  | "setImportance"
  | "showImportanceDropdown"
  | "setShowImportanceDropdown"
  | "importanceOptions"
  | "selectedImportance"
  | "handleOpenRecipientModal"
  | "to"
  | "setTo"
  | "cc"
  | "setCc"
  | "toSearch"
  | "setToSearch"
  | "ccSearch"
  | "setCcSearch"
  | "setSearchParams"
  | "showToDropdown"
  | "setShowToDropdown"
  | "showCcDropdown"
  | "setShowCcDropdown"
  | "showCcField"
  | "setShowCcField"
  | "loadingUsers"
  | "availableUsers"
  | "subject"
  | "setSubject"
  | "attachments"
  | "setAttachments"
  | "setPreviewAttachment"
  | "isReadOnly"
  | "fileInputRef"
  | "handleFileChange"
>;

/** Модалка реквизитов: тип, важность, получатели, тема и вложения письма. */
export const ComposeDetailsForm = ({
  initialData,
  showDetails,
  setShowDetails,
  composeSenderName,
  composeSenderPhoto,
  composeDate,
  letterType,
  setLetterType,
  showLetterTypeDropdown,
  setShowLetterTypeDropdown,
  letterTypeOptions,
  importance,
  setImportance,
  showImportanceDropdown,
  setShowImportanceDropdown,
  importanceOptions,
  selectedImportance,
  handleOpenRecipientModal,
  to,
  setTo,
  cc,
  setCc,
  toSearch,
  setToSearch,
  ccSearch,
  setCcSearch,
  setSearchParams,
  showToDropdown,
  setShowToDropdown,
  showCcDropdown,
  setShowCcDropdown,
  showCcField,
  setShowCcField,
  loadingUsers,
  availableUsers,
  subject,
  setSubject,
  attachments,
  setAttachments,
  setPreviewAttachment,
  isReadOnly,
  fileInputRef,
  handleFileChange,
}: TProps) => {
  const closeTo = useCallback(() => setShowToDropdown(false), [setShowToDropdown]);
  const closeCc = useCallback(() => setShowCcDropdown(false), [setShowCcDropdown]);
  const toBlur = useBlurCloseTimer(closeTo);
  const ccBlur = useBlurCloseTimer(closeCc);

  return (
    <ComposeDetailsModal
      open={showDetails}
      onClose={() => setShowDetails(false)}
      senderName={composeSenderName}
      senderPhotoUrl={composeSenderPhoto}
      regNumber={initialData?.item?.reg_number}
      date={composeDate}
    >
      <div className="px-6 pt-5 pb-4 border-b border-slate-100 dark:border-th-high">
        <div className="flex items-start gap-3">
          <label className="text-sm font-semibold text-slate-500 pt-2 w-20 flex-shrink-0 dark:text-slate-400">
            Тип
          </label>
          <LetterTypeSelect
            letterType={letterType}
            setLetterType={setLetterType}
            showLetterTypeDropdown={showLetterTypeDropdown}
            setShowLetterTypeDropdown={setShowLetterTypeDropdown}
            letterTypeOptions={letterTypeOptions}
          />
          <ImportanceSelect
            importance={importance}
            setImportance={setImportance}
            showImportanceDropdown={showImportanceDropdown}
            setShowImportanceDropdown={setShowImportanceDropdown}
            importanceOptions={importanceOptions}
            selectedImportance={selectedImportance}
          />
        </div>
      </div>

      <RecipientField
        wrapperClassName="px-6 pt-5 pb-4 border-b border-slate-100 overflow-visible z-20 dark:border-th-high"
        label="Кому"
        placeholder="Поиск получателя..."
        onPickFromRegistry={handleOpenRecipientModal}
        recipients={to}
        onRemove={(r) => setTo((prev) => prev.filter((x) => x.id !== r.id))}
        search={toSearch}
        onSearchChange={(e) => {
          setToSearch(e.target.value);
          setSearchParams({ query: e.target.value });
          setShowToDropdown(true);
        }}
        onSearchFocus={() => {
          setSearchParams({ query: toSearch });
          setShowToDropdown(true);
        }}
        onSearchBlur={toBlur.schedule}
        dropdown={
          <UserDropdown
            isOpen={showToDropdown}
            loadingUsers={loadingUsers}
            availableUsers={availableUsers}
            onSelect={(u) => {
              toBlur.cancel();
              setTo([...to, u]);
              setToSearch("");
              setSearchParams({ query: "" });
              setShowToDropdown(false);
            }}
          />
        }
      >
        <button
          type="button"
          onClick={() => setShowCcField((v) => !v)}
          className="text-xs text-th-accent-600 cursor-pointer font-semibold hover:text-th-accent-800 transition-colors pt-2 flex-shrink-0"
        >
          {showCcField ? "- Скрыть копию" : "+ Копия"}
        </button>
      </RecipientField>

      <AnimatePresence>
        {showCcField && (
          <RecipientField
            wrapperClassName="px-6 pb-4 border-b border-slate-100 overflow-visible z-10 dark:border-th-high"
            label="Копия"
            placeholder="Поиск получателя копии..."
            onPickFromRegistry={handleOpenRecipientModal}
            recipients={cc}
            onRemove={(r) => setCc((prev) => prev.filter((x) => x.id !== r.id))}
            search={ccSearch}
            onSearchChange={(e) => {
              setCcSearch(e.target.value);
              setSearchParams({ query: e.target.value });
              setShowCcDropdown(true);
            }}
            onSearchFocus={() => {
              setSearchParams({ query: ccSearch });
              setShowCcDropdown(true);
            }}
            onSearchBlur={ccBlur.schedule}
            dropdown={
              <UserDropdown
                isOpen={showCcDropdown}
                loadingUsers={loadingUsers}
                availableUsers={availableUsers}
                onSelect={(u) => {
                  ccBlur.cancel();
                  setCc([...cc, u]);
                  setCcSearch("");
                  setSearchParams({ query: "" });
                  setShowCcDropdown(false);
                }}
              />
            }
          />
        )}
      </AnimatePresence>

      <div className="px-6 py-4 border-b border-slate-100 dark:border-th-high">
        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-slate-500 w-20 flex-shrink-0 dark:text-slate-400">
            Тема
          </label>
          <input
            type="text"
            placeholder="Укажите тему письма..."
            className="flex-1 text-sm text-slate-800 placeholder-slate-400 bg-transparent border-0 outline-none focus:outline-none dark:text-slate-100"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>
      </div>

      <AttachmentsField
        attachments={attachments}
        onPreview={setPreviewAttachment}
        onRemove={(file) => setAttachments((prev) => prev.filter((f) => f.id !== file.id))}
        isReadOnly={isReadOnly}
        fileInputRef={fileInputRef}
        onFileChange={handleFileChange}
      />
    </ComposeDetailsModal>
  );
};
