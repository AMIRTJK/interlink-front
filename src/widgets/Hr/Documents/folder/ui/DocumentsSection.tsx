import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { LayoutGrid, List } from "lucide-react";
import { useLocation } from "react-router-dom";
import { EmptyState } from "@shared/ui";
import { cn, pickUrlOption, useUrlState } from "@shared/lib";
import { toast } from "@shared/lib/toast";
import { NoBackendNote } from "../../../common";
import { PANEL_CLASS } from "../../../EmployeePage/model";
import { ConfirmDialog, Segmented } from "../../../Settings/common";
import { useDocumentMutations } from "../../api";
import { formatDocumentsCount } from "../../lib";
import type { IDocumentItem } from "../../model";
import { countCategories } from "../lib";
import { ALL_CATEGORIES, FOLDER_URL_DEFAULTS, FOLDER_VIEWS } from "../model";
import { CategoryChips } from "./CategoryChips";
import { DocumentRow } from "./DocumentRow";
import { DocumentSheet } from "./DocumentSheet";
import { DocumentsSkeleton } from "./FolderSkeleton";
import { LoadWarning } from "./LoadWarning";

interface IProps {
  documents: IDocumentItem[];
  isLoading: boolean;
  isServerError: boolean;
  isLocalError: boolean;
  onRetry: () => void;
  onAdd: () => void;
  newKeys: string[];
  /** Поиск реестра: уходит в документ, чтобы путь назад его не потерял. */
  listSearch: string;
}

const VIEW_SEGMENTS = [
  { value: "list", label: "Список", icon: <List size={14} aria-hidden /> },
  { value: "cards", label: "Карточки", icon: <LayoutGrid size={14} aria-hidden /> },
] as const;

export const DocumentsSection = ({
  documents,
  isLoading,
  isServerError,
  isLocalError,
  onRetry,
  onAdd,
  newKeys,
  listSearch,
}: IProps) => {
  const { search: folderSearch } = useLocation();
  const [urlState, setUrlState] = useUrlState(FOLDER_URL_DEFAULTS);
  const { removeDocument } = useDocumentMutations();
  const [removing, setRemoving] = useState<IDocumentItem | null>(null);

  const view = pickUrlOption(urlState.view, FOLDER_VIEWS, FOLDER_VIEWS[0]);
  const categories = countCategories(documents);
  // Последний документ категории могли удалить: тогда показываем все.
  const category = pickUrlOption(
    urlState.category,
    categories.map(({ id }) => id),
    ALL_CATEGORIES,
  );
  const visible =
    category === ALL_CATEGORIES
      ? documents
      : documents.filter(({ categoryId }) => categoryId === category);
  const isError = isServerError || isLocalError;

  const handleRemove = async () => {
    const id = removing?.local?.id;
    setRemoving(null);
    if (!id) return;
    try {
      await removeDocument(id);
      toast.success("Документ удалён");
    } catch {
      // Причину уже показал тост мутации.
    }
  };

  const renderDocuments = () => {
    if (isLoading) return <DocumentsSkeleton />;
    if (documents.length === 0) {
      return isError ? (
        <EmptyState
          title="Не удалось загрузить документы"
          description="Проверьте соединение и попробуйте ещё раз."
          actionText="Повторить"
          onAction={onRetry}
        />
      ) : (
        <EmptyState
          title="Документов пока нет"
          description="Добавьте первый документ в личное дело сотрудника."
          actionText="Добавить документ"
          onAction={onAdd}
        />
      );
    }
    const DocumentView = view === "cards" ? DocumentSheet : DocumentRow;
    return (
      <>
        <LoadWarning isServerError={isServerError} isLocalError={isLocalError} onRetry={onRetry} />
        <CategoryChips
          categories={categories}
          total={documents.length}
          active={category}
          onChange={(id) => setUrlState({ category: id })}
        />
        <ul
          className={
            view === "cards"
              ? "hr-doc-grid"
              : cn(
                  PANEL_CLASS,
                  "divide-y divide-zinc-200 overflow-hidden dark:divide-th-high/60",
                )
          }
        >
          {visible.map((item) => (
            <DocumentView
              key={item.key}
              item={item}
              isNew={newKeys.includes(item.key)}
              linkState={{ listSearch, folderSearch }}
              onRemove={setRemoving}
            />
          ))}
        </ul>
      </>
    );
  };

  return (
    <section className="space-y-4" aria-labelledby="hr-folder-documents">
      <div className="flex flex-wrap items-center gap-3">
        <h2
          id="hr-folder-documents"
          className="text-base font-semibold text-slate-800 dark:text-slate-100"
        >
          Документы
        </h2>
        {!isLoading && documents.length > 0 && (
          <>
            <span className="rounded-full bg-slate-500/10 px-2.5 py-1 text-xs text-slate-600 dark:text-slate-300">
              {formatDocumentsCount(documents.length)}
            </span>
            <Segmented
              label="Вид списка"
              isLabelHidden
              value={view}
              segments={VIEW_SEGMENTS}
              onChange={(next) => setUrlState({ view: next })}
            />
          </>
        )}
      </div>
      <NoBackendNote>
        Документы, созданные на портале, хранятся только в этом браузере: на другом компьютере их не
        будет видно.
      </NoBackendNote>
      {renderDocuments()}

      <AnimatePresence>
        {removing && (
          <ConfirmDialog
            key="remove-document"
            title="Удалить документ?"
            text={`«${removing.title}» будет удалён вместе с версиями и файлами. Вернуть его не получится.`}
            confirmText="Удалить"
            onConfirm={() => void handleRemove()}
            onClose={() => setRemoving(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
};
