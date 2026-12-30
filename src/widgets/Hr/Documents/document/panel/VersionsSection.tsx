import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { History } from "lucide-react";
import { toast } from "@shared/lib/toast";
import { SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import { useDocumentVersions } from "../../api";
import type { IDocumentContent, IDocumentVersion } from "../../model";
import { CHIP_CLASS } from "../model";
import { formatMoment } from "../lib";
import { PanelSection, SectionCount } from "./PanelSection";
import { VersionDialog } from "./VersionDialog";

interface IProps {
  documentId: string;
  canRestore: boolean;
  onRestore: (content: IDocumentContent) => void;
}

export const VersionsSection = ({ documentId, canRestore, onRestore }: IProps) => {
  const { data: versions = [], isLoading, isError, refetch } = useDocumentVersions(documentId);
  const [opened, setOpened] = useState<IDocumentVersion | null>(null);
  const currentId = versions[0]?.id;

  const handleRestore = ({ index, content }: IDocumentVersion) => {
    setOpened(null);
    onRestore(content);
    toast.success(`На листе текст версии ${index}. Сохраните, чтобы он стал новой версией.`);
  };

  return (
    <PanelSection
      title="История версий"
      icon={History}
      extra={<SectionCount count={versions.length} />}
    >
      {isLoading && (
        <div
          role="status"
          aria-label="Загрузка версий"
          className="h-14 animate-pulse rounded-2xl bg-slate-500/15 motion-reduce:animate-none"
        />
      )}
      {isError && (
        <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
          <p>Не удалось прочитать версии.</p>
          <button type="button" onClick={() => void refetch()} className={SECONDARY_BUTTON_CLASS}>
            Повторить
          </button>
        </div>
      )}
      {!isLoading && !isError && (
        <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
          {versions.length > 0
            ? "Каждое сохранение создаёт новую версию. Нажмите на версию, чтобы открыть её."
            : "Версий пока нет. Первая появится после сохранения."}
        </p>
      )}
      {versions.length > 0 && (
        <ul className="max-h-80 space-y-1.5 overflow-y-auto">
          {versions.map((version) => (
            <li key={version.id}>
              <button
                type="button"
                onClick={() => setOpened(version)}
                className="w-full cursor-pointer rounded-2xl border border-zinc-200 px-3 py-2 text-left -outline-offset-2 outline-th-accent-500 transition-colors hover:border-th-accent-500/40 focus-visible:outline-2 dark:border-th-high"
              >
                <span className="flex items-center justify-between gap-2 text-[13px] font-medium text-slate-800 dark:text-slate-100">
                  Версия {version.index}
                  {version.id === currentId && (
                    <span
                      className={`${CHIP_CLASS} bg-th-accent-500/10 text-th-accent-700 dark:text-th-accent-400`}
                    >
                      Текущая
                    </span>
                  )}
                </span>
                <span className="block wrap-anywhere text-xs text-slate-600 dark:text-slate-300">
                  {version.author} · {formatMoment(version.savedAt)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <AnimatePresence>
        {opened && (
          <VersionDialog
            key="version"
            version={opened}
            onRestore={
              canRestore && opened.id !== currentId ? () => handleRestore(opened) : undefined
            }
            onClose={() => setOpened(null)}
          />
        )}
      </AnimatePresence>
    </PanelSection>
  );
};
