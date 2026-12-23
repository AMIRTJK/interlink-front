import { HardDrive } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { FOCUS_RING } from "../common/styles";
import { BACKEND_TEXTS } from "./backendGaps";

/** Отметка у того, что хранится только в браузере. */
export const BackendMark = () => (
  <Tooltip title={BACKEND_TEXTS.mark}>
    <span
      role="img"
      tabIndex={0}
      aria-label={BACKEND_TEXTS.mark}
      className={`inline-flex rounded text-slate-500 dark:text-slate-400 ${FOCUS_RING}`}
    >
      <HardDrive size={14} aria-hidden />
    </span>
  </Tooltip>
);
