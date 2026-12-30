import { useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { useDialogBehavior } from "../../../common/useDialogBehavior";
import type { IOrderRecord } from "../../server/model";
import { OrderDetailModal } from "../../server/ui/OrderDetailModal";

interface IProps {
  record: IOrderRecord;
  onClose: () => void;
}

/** Просмотр приказа сервера. Порталом: внутри страницы окно оказалось бы под шапкой. */
export const ServerOrderView = ({ record, onClose }: IProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  useDialogBehavior(panelRef, onClose);

  return createPortal(
    <motion.div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Приказ № ${record.number}`}
      tabIndex={-1}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[200] outline-none"
    >
      <OrderDetailModal record={record} onClose={onClose} />
    </motion.div>,
    document.body,
  );
};
