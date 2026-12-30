import { useState } from "react";
import { EmptyState } from "@shared/ui";
import { HrDialog, NoBackendNote } from "../../common";
import type { IEmployee } from "../../Employees/model";
import { HINT_CLASS } from "../../Settings/common";
import { useHrDocuments } from "../api";
import { BATCH_MAX, type ILocalDocument } from "../model";
import { CatalogSearch } from "./CatalogSearch";
import { CategoryNav } from "./CategoryNav";
import { DialogFooter } from "./DialogFooter";
import { MissingFields } from "./MissingFields";
import { SelectedTypes } from "./SelectedTypes";
import { TypeCard } from "./TypeCard";
import { useCatalogSelection } from "./useCatalogSelection";
import { useCreateDocuments } from "./useCreateDocuments";

interface IProps {
  employee: IEmployee;
  onClose: () => void;
  onCreated: (documents: ILocalDocument[]) => void;
}

/** Каталог видов документов: выбранные создаются за одну операцию. */
export const AddDocumentsDialog = ({ employee, onClose, onCreated }: IProps) => {
  const { documents, types, isServerError, isLocalError } = useHrDocuments(employee.id);
  const catalog = useCatalogSelection(types);
  const { create, isPending, context, isRequisitesPending, isRequisitesError } =
    useCreateDocuments(employee);
  const [isCreated, setIsCreated] = useState(false);

  // Пока окно закрывается, кнопка ещё на экране: второй раз создать нельзя.
  const isLocked = isPending || isCreated;
  const { selected, visible, category, search } = catalog;
  const presentTypes = new Set(
    documents.filter(({ status }) => status !== "cancelled").map(({ typeId }) => typeId),
  );
  const isFoundElsewhere = category !== "all" && catalog.foundCount > 0;

  const handleClose = () => {
    if (!isPending) onClose();
  };

  const handleCreate = () => {
    void create(selected).then(
      (created) => {
        setIsCreated(true);
        onCreated(created);
      },
      // Причину показал тост, выбор остаётся для повтора.
      () => undefined,
    );
  };

  return (
    <HrDialog label="Добавление документов" onClose={handleClose} className="h-[840px] max-w-[1100px]">
      <div className="flex min-h-0 flex-1 flex-col [@media(max-height:520px)]:overflow-y-auto">
        <header className="shrink-0 border-b border-zinc-200 bg-gradient-to-br from-th-accent-100/80 to-transparent py-4 pl-4 pr-14 sm:pl-6 dark:border-th-high dark:from-th-accent-950/60">
          <h2 className="text-lg font-semibold text-slate-900 sm:text-xl dark:text-slate-100">
            Добавление документов
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
            Выберите один или несколько видов — до {BATCH_MAX} за раз.
          </p>
        </header>

        <div className="flex min-h-0 flex-1 flex-col md:flex-row [@media(max-height:520px)]:flex-none">
          <CategoryNav
            categories={catalog.categories}
            value={category}
            onChange={catalog.setCategory}
          />
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="shrink-0 px-4 pb-3 pt-2 sm:px-6 md:pl-3 md:pt-4">
              <CatalogSearch value={search} onChange={catalog.setSearch} />
            </div>
            {/* Ключ возвращает прокрутку к началу при смене категории. */}
            <div
              key={category}
              className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pb-4 pt-1 sm:px-6 md:pl-3"
            >
              <NoBackendNote>
                Документы сохранятся только в этом браузере. Тексты примерные: перечень видов и
                формулировки согласуйте с кадровой службой.
              </NoBackendNote>
              {(isServerError || isLocalError) && (
                <p role="status" className={HINT_CLASS}>
                  Часть документов сотрудника не загрузилась: отметка «Уже есть» может быть неполной.
                </p>
              )}
              {visible.length === 0 ? (
                <EmptyState
                  title="Ничего не найдено"
                  description={
                    isFoundElsewhere
                      ? "В этой категории совпадений нет, но они есть в других."
                      : "Проверьте запрос или введите другое слово."
                  }
                  actionText={isFoundElsewhere ? "Искать во всех категориях" : "Очистить поиск"}
                  onAction={() =>
                    isFoundElsewhere ? catalog.setCategory("all") : catalog.setSearch("")
                  }
                />
              ) : (
                <div
                  role="group"
                  aria-label="Виды документов"
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {visible.map((type) => {
                    const isSelected = catalog.selectedIds.includes(type.id);
                    return (
                      <TypeCard
                        key={type.id}
                        type={type}
                        isSelected={isSelected}
                        isPresent={presentTypes.has(type.id)}
                        isDisabled={isLocked || (catalog.isLimitReached && !isSelected)}
                        onToggle={() => catalog.toggle(type.id)}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter
          employee={employee}
          selectedCount={selected.length}
          isLimitReached={catalog.isLimitReached}
          isPending={isLocked}
          onCancel={handleClose}
          onCreate={handleCreate}
        >
          {selected.length === 0 ? (
            <p className={HINT_CLASS}>
              Листы A4 получат номер и данные сотрудника, к личным документам файлы добавите после
              создания.
            </p>
          ) : (
            <SelectedTypes
              types={selected}
              isDisabled={isLocked}
              onRemove={catalog.toggle}
              onClear={catalog.clear}
            />
          )}
          {!isRequisitesPending && (
            <MissingFields
              types={selected}
              context={context}
              isRequisitesError={isRequisitesError}
            />
          )}
        </DialogFooter>
      </div>
    </HrDialog>
  );
};
