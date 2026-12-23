import { ClipboardList } from "lucide-react";
import { cn } from "@shared/lib";
import { TEXTS } from "../../texts";
import { FOCUS_RING, ROW, ROW_IDLE } from "../common/styles";

interface IProps {
  hasNews: boolean;
  isCompact?: boolean;
  onOpen: () => void;
}

/** Прежний список заметок со сроками, статусами и метками. */
export const RegistryButton = ({ hasNews, isCompact = false, onOpen }: IProps) => (
  <button
    type="button"
    aria-label={hasNews ? `${TEXTS.registry}. ${TEXTS.registryNews}` : TEXTS.registry}
    onClick={onOpen}
    className={cn(
      ROW,
      ROW_IDLE,
      FOCUS_RING,
      "relative h-10 text-sm",
      isCompact && "size-10 justify-center px-0",
    )}
  >
    <ClipboardList size={17} aria-hidden className="shrink-0 opacity-70" />
    {!isCompact && TEXTS.registry}
    {hasNews && (
      <span
        aria-hidden
        className={cn("size-2 rounded-full bg-rose-500", isCompact ? "absolute right-1.5 top-1.5" : "ml-auto")}
      />
    )}
  </button>
);
