import { useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import type { ICreateOrderDTO } from "@entities/hr";
import { OrderForm } from "../../server/ui/OrderForm";
import { useCreateServerOrder } from "../../server/useCreateServerOrder";

interface IProps {
  /** Сколько приказов уже есть на сервере: из него форма предлагает номер. */
  serverCount: number;
  onClose: () => void;
}

/** Создание приказа сразу на сервере, прежней формой. */
export const ServerOrderForm = ({ serverCount, onClose }: IProps) => {
  const { mutate } = useCreateServerOrder();
  const isSendingRef = useRef(false);

  const handleSave = (payload: ICreateOrderDTO, files: File[]) => {
    // Загрузка файлов небыстрая: повторный клик не должен создать второй приказ.
    if (isSendingRef.current) return;
    isSendingRef.current = true;
    mutate(
      { payload, files },
      {
        onSuccess: onClose,
        onError: () => {
          isSendingRef.current = false;
        },
      },
    );
  };

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Новый приказ на сервере"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[200]"
    >
      <OrderForm
        initialRecord={null}
        orderCounter={serverCount + 1}
        title="Новый приказ"
        onClose={onClose}
        onSave={handleSave}
      />
    </motion.div>,
    document.body,
  );
};
