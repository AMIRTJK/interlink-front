import { memo, useCallback, useEffect, useState } from "react";
import { Modal } from "antd";
import { ArrowLeft } from "lucide-react";
import { If, Tooltip } from "@shared/ui";
import { buildDetailsTitle, TAnalyticsDetailsTarget } from "../detailsModel";
import { AnalyticsDetailsBody } from "./AnalyticsDetailsBody";

interface IProps {
  target: TAnalyticsDetailsTarget | null;
  onClose: () => void;
}

/** Детализация показателя: список задач/событий и карточка выбранного элемента. */
export const AnalyticsDetailsModal = memo(({ target, onClose }: IProps) => {
  const [page, setPage] = useState(1);
  const [openedId, setOpenedId] = useState<number | null>(null);

  // Новый показатель — новая выборка: страница и открытая карточка сбрасываются.
  useEffect(() => {
    setPage(1);
    setOpenedId(null);
  }, [target]);

  const handleBackToList = useCallback(() => setOpenedId(null), []);
  const handleOpenItem = useCallback((id: number) => setOpenedId(id), []);
  const handlePageChange = useCallback((next: number) => setPage(next), []);

  return (
    <Modal
      open={target !== null}
      onCancel={onClose}
      footer={null}
      destroyOnClose
      width={620}
      title={
        <div className="flex items-center gap-2">
          <If is={openedId !== null}>
            <Tooltip title="Назад к списку">
              <button
                type="button"
                aria-label="Назад к списку"
                onClick={handleBackToList}
                className="rounded-lg p-1.5 text-zinc-500 dark:text-slate-300 hover:bg-zinc-100 dark:hover:bg-th-high/50 transition-colors duration-150 cursor-pointer"
              >
                <ArrowLeft size={16} />
              </button>
            </Tooltip>
          </If>
          <span className="text-base font-bold text-zinc-800 dark:text-slate-100">
            {target ? buildDetailsTitle(target) : ""}
          </span>
        </div>
      }
    >
      <div className="pt-2 pb-1">
        <AnalyticsDetailsBody
          target={target}
          page={page}
          openedId={openedId}
          onPageChange={handlePageChange}
          onOpenItem={handleOpenItem}
        />
      </div>
    </Modal>
  );
});
