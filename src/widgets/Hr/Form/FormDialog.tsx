import type { ReactNode } from "react";
import { Modal } from "antd";
import { X } from "lucide-react";
import { FormTheme } from "./FormTheme";

interface IProps {
  /** Без заголовка окно без полей: шапку рисует содержимое. */
  title?: string;
  description?: string;
  width?: number | string;
  buttonRadius?: number;
  onClose: () => void;
  children: ReactNode;
}

const DEFAULT_WIDTH = 512;

export const FormDialog = ({
  title,
  description,
  width = DEFAULT_WIDTH,
  buttonRadius,
  onClose,
  children,
}: IProps) => (
  <Modal
    open
    centered
    width={width}
    footer={null}
    title={null}
    rootClassName="hr-dialog"
    closeIcon={<X className="size-4" />}
    onCancel={onClose}
  >
    <FormTheme buttonRadius={buttonRadius}>
      {title ? (
        <div className="flex max-h-[92dvh] flex-col">
          <header className="px-6 pb-3 pt-6">
            <h2 className="pr-8 text-xl font-semibold leading-none tracking-tight text-zinc-800 dark:text-slate-100">
              {title}
            </h2>
            {description && (
              <p className="mt-1.5 text-sm text-zinc-500 dark:text-slate-400">{description}</p>
            )}
          </header>
          <div className="min-h-0 overflow-y-auto px-6 pb-6 pt-1">{children}</div>
        </div>
      ) : (
        children
      )}
    </FormTheme>
  </Modal>
);
