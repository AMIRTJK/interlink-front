import { useCallback, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Settings2 } from "lucide-react";
import { HrDialog, NoBackendNote } from "../common";
import type { IEmployee } from "../Employees/model";
import { BlanksTab } from "./blanks/BlanksTab";
import { ConfirmDialog } from "./common";
import { DictionariesTab } from "./dictionaries/DictionariesTab";
import { RequisitesProvider } from "./organization/RequisitesProvider";
import { RulesTab } from "./rules/RulesTab";
import { SettingsTabs } from "./SettingsTabs";
import { getSettingsTabId, SETTINGS_PANEL_ID, type TSettingsTab } from "./settingsTabsModel";
import { useHrSettingsStorage } from "./storage";

interface IProps {
  employees: IEmployee[];
  onClose: () => void;
}

export const HrSettingsModal = ({ employees, onClose }: IProps) => {
  const storage = useHrSettingsStorage();
  const [tab, setTab] = useState<TSettingsTab>("blanks");
  const [pendingLeave, setPendingLeave] = useState<{ run: () => void } | null>(null);
  // Нужно только обработчикам ухода, на вид окна не влияет — поэтому ref.
  const isDirtyRef = useRef(false);

  const handleDirtyChange = useCallback((isDirty: boolean) => {
    isDirtyRef.current = isDirty;
  }, []);

  /** Уход с экрана: сразу или после согласия потерять правки. */
  const guard = (action: () => void) => {
    if (isDirtyRef.current) setPendingLeave({ run: action });
    else action();
  };

  const confirmLeave = () => {
    isDirtyRef.current = false;
    setPendingLeave(null);
    pendingLeave?.run();
  };

  return (
    <>
      <HrDialog label="Настройки HR" onClose={() => guard(onClose)} size="screen">
        <header className="flex shrink-0 flex-col gap-2.5 border-b border-zinc-200 px-4 py-3 dark:border-th-high md:flex-row md:items-center md:gap-4 md:pl-6 md:pr-16">
          <div className="flex shrink-0 items-center gap-2.5 pr-10 md:pr-0">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-th-accent-100/70 text-th-accent-700 dark:bg-th-accent-950/50 dark:text-th-accent-400">
              <Settings2 size={16} aria-hidden />
            </span>
            <h2 className="whitespace-nowrap text-base font-semibold">Настройки HR</h2>
          </div>
          <SettingsTabs
            active={tab}
            blanksCount={storage.blanks.length}
            onSelect={(next) => guard(() => setTab(next))}
          />
        </header>

        <div
          key={tab}
          id={SETTINGS_PANEL_ID}
          role="tabpanel"
          aria-labelledby={getSettingsTabId(tab)}
          className="min-h-0 flex-1 overflow-y-auto bg-slate-500/[0.03] p-3 [scrollbar-gutter:stable] sm:p-5"
        >
          {tab === "blanks" && (
            <RequisitesProvider settings={storage.organization}>
              <BlanksTab
                blanks={storage.blanks}
                updateBlanks={storage.updateBlanks}
                onDirtyChange={handleDirtyChange}
                guard={guard}
              />
            </RequisitesProvider>
          )}
          {tab === "dictionaries" && (
            <DictionariesTab
              dictionaries={storage.dictionaries}
              employees={employees}
              updateDictionaries={storage.updateDictionaries}
              onDirtyChange={handleDirtyChange}
              guard={guard}
            />
          )}
          {tab === "rules" && (
            <RulesTab
              rules={storage.rules}
              onSave={storage.saveRules}
              organization={storage.organization}
              updateOrganization={storage.updateOrganization}
              onDirtyChange={handleDirtyChange}
              guard={guard}
            />
          )}
        </div>

        <footer className="shrink-0 border-t border-zinc-200 px-3 py-2 dark:border-th-high sm:px-5">
          <NoBackendNote>
            Бланки, справочники и правила сохраняются только в этом браузере и другим
            пользователям не видны.
          </NoBackendNote>
        </footer>
      </HrDialog>

      <AnimatePresence>
        {pendingLeave && (
          <ConfirmDialog
            key="leave"
            title="Есть несохранённые изменения"
            text="Если уйти сейчас, они пропадут."
            confirmText="Уйти без сохранения"
            cancelText="Остаться"
            onConfirm={confirmLeave}
            onClose={() => setPendingLeave(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
};
