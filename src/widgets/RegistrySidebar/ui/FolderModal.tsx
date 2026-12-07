import { Modal, Form, Input, FormInstance } from "antd";
import { FolderPlus, FolderPen } from "lucide-react";

interface IProps {
  isOpen: boolean;
  isEditing: boolean;
  parentId: number | null;
  form: FormInstance;
  onCancel: () => void;
  onFinish: (values: { name: string; prefix?: string }) => void;
}

const FOLDER_MODAL_Z_INDEX = 2000;

const INPUT_CLASS = "h-10! rounded-xl! text-sm!";

const LABEL_CLASS =
  "text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400";

export const FolderModal = ({
  isOpen,
  isEditing,
  form,
  onCancel,
  onFinish,
}: IProps) => {
  const Icon = isEditing ? FolderPen : FolderPlus;

  const title = (
    <div className="flex items-center gap-3">
      <span className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-th-accent-50 text-th-accent-600 dark:bg-th-accent-900/35 dark:text-th-accent-300">
        <Icon size={20} />
      </span>
      <span className="flex flex-col min-w-0">
        <span className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-tight">
          {isEditing ? "Редактировать папку" : "Создать папку"}
        </span>
        <span className="text-xs font-normal text-slate-500 dark:text-slate-400 mt-0.5">
          {isEditing
            ? "Измените название или префикс папки"
            : "Папка появится в боковой панели реестра"}
        </span>
      </span>
    </div>
  );

  return (
    <Modal
      title={title}
      open={isOpen}
      onCancel={onCancel}
      footer={null}
      centered
      width={420}
      zIndex={FOLDER_MODAL_Z_INDEX}
    >
      <Form
        form={form}
        onFinish={onFinish}
        layout="vertical"
        autoComplete="off"
        requiredMark={false}
        className="pt-4"
      >
        <Form.Item
          name="name"
          label={<span className={LABEL_CLASS}>Название</span>}
          rules={[{ required: true, message: "Введите название" }]}
          className="mb-4"
        >
          <Input placeholder="Введите название" className={INPUT_CLASS} />
        </Form.Item>

        <Form.Item
          name="prefix"
          label={
            <span className={LABEL_CLASS}>
              Префикс{" "}
              <span className="normal-case tracking-normal font-normal text-slate-400 dark:text-slate-500">
                — необязательно
              </span>
            </span>
          }
          className="mb-6"
        >
          <Input placeholder="Введите префикс" className={INPUT_CLASS} />
        </Form.Item>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-th-high dark:text-slate-200 dark:hover:bg-th-high transition-colors cursor-pointer"
          >
            Отмена
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-th-accent-600 hover:bg-th-accent-700 text-white shadow-sm transition-colors cursor-pointer"
          >
            {isEditing ? "Сохранить" : "Создать"}
          </button>
        </div>
      </Form>
    </Modal>
  );
};
