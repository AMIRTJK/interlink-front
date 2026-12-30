import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { If } from "@shared/ui";
import { SIDE_LABEL, type TSide } from "../passportUploadStepModel";
import { CameraDialog } from "./CameraDialog";
import { getCameraMode } from "./cameraModel";

interface IProps {
  side: TSide;
  onFile: (file?: File | null) => void;
}

export const CameraButton = ({ side, onFile }: IProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode] = useState(getCameraMode);
  const [isOpen, setIsOpen] = useState(false);

  if (!mode) return null;

  const handleClick = () => {
    if (mode === "stream") setIsOpen(true);
    else inputRef.current?.click();
  };

  const handleUse = (file: File) => {
    setIsOpen(false);
    onFile(file);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={`Снять камерой: ${SIDE_LABEL[side].toLowerCase()}`}
        className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-600 outline-th-accent-500 transition-colors hover:border-th-accent-400 focus-visible:outline-2 dark:border-th-raised dark:bg-th-base/50 dark:text-slate-400"
      >
        <Camera size={14} aria-hidden />
        Снять камерой
      </button>

      <If is={mode === "capture"}>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden-input"
          onChange={(e) => {
            onFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </If>

      <If is={isOpen}>
        <CameraDialog side={side} onUse={handleUse} onClose={() => setIsOpen(false)} />
      </If>
    </>
  );
};
