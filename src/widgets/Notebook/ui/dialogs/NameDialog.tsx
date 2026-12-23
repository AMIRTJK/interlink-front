import { useId, useState } from "react";
import { Input, Modal } from "antd";
import { cn } from "@shared/lib";
import { COMMON_TEXTS } from "@shared/config";
import { Tooltip } from "@shared/ui";
import {
  NAME_MAX_LENGTH,
  SECTION_COLOR_KEYS,
  SECTION_COLORS,
  type TSectionColor,
} from "../../model";
import { FOCUS_RING } from "../common/styles";
import { DIALOG_TEXTS } from "./model";

interface IProps {
  heading: string;
  placeholder: string;
  initialName?: string;
  /** Есть только у раздела. */
  initialColor?: TSectionColor;
  onSubmit: (name: string, color: TSectionColor) => Promise<boolean>;
  onClose: () => void;
}

export const NameDialog = ({
  heading,
  placeholder,
  initialName = "",
  initialColor,
  onSubmit,
  onClose,
}: IProps) => {
  const nameId = useId();
  const [name, setName] = useState(initialName);
  const [color, setColor] = useState<TSectionColor>(initialColor ?? "sky");
  const [isSaving, setIsSaving] = useState(false);
  const canSubmit = name.trim() !== "" && !isSaving;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSaving(true);
    const isDone = await onSubmit(name.trim(), color);
    setIsSaving(false);
    if (isDone) onClose();
  };

  return (
    <Modal
      open
      centered
      width={420}
      title={heading}
      okText={COMMON_TEXTS.save}
      cancelText={COMMON_TEXTS.cancel}
      okButtonProps={{ disabled: !canSubmit, loading: isSaving }}
      onOk={() => void handleSubmit()}
      onCancel={onClose}
    >
      <form
        className="flex flex-col gap-4 py-3"
        onSubmit={(event) => {
          event.preventDefault();
          void handleSubmit();
        }}
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor={nameId} className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {DIALOG_TEXTS.name}
          </label>
          <Input
            id={nameId}
            autoFocus
            size="large"
            value={name}
            maxLength={NAME_MAX_LENGTH}
            placeholder={placeholder}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        {initialColor && (
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              {DIALOG_TEXTS.color}
            </legend>
            <div className="flex flex-wrap gap-2.5">
              {SECTION_COLOR_KEYS.map((key) => (
                <Tooltip key={key} title={SECTION_COLORS[key].label}>
                  <button
                    type="button"
                    aria-label={SECTION_COLORS[key].label}
                    aria-pressed={key === color}
                    onClick={() => setColor(key)}
                    className={cn(
                      "size-8 cursor-pointer rounded-full border-0 transition-transform",
                      FOCUS_RING,
                      key === color && "scale-110 ring-2 ring-slate-500 ring-offset-2 ring-offset-transparent dark:ring-slate-200",
                    )}
                    style={{ backgroundColor: SECTION_COLORS[key].value }}
                  />
                </Tooltip>
              ))}
            </div>
          </fieldset>
        )}
      </form>
    </Modal>
  );
};
