import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from "lucide-react";
import { Tooltip } from "@shared/ui";
import type { ISaveState, INotePage } from "../../model";
import type { IPlace } from "../../lib/pages";
import { TEXTS } from "../../texts";
import { IconButton } from "../common/IconButton";
import { PageMenu, type IPageMenuProps } from "./PageMenu";
import { SaveStatus } from "./SaveStatus";

export interface IEditorHeaderProps {
  place: IPlace;
  page: INotePage;
  state: ISaveState | undefined;
  isNarrow: boolean;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onBack: () => void;
}

interface IProps extends IEditorHeaderProps {
  menu: IPageMenuProps;
  onRetry: () => void;
}

export const EditorHeader = ({
  place,
  page,
  state,
  isNarrow,
  isExpanded,
  onToggleExpanded,
  onBack,
  menu,
  onRetry,
}: IProps) => (
  <header className="flex min-h-[68px] shrink-0 items-center gap-2 px-4 @3xl:px-7">
    {isNarrow ? (
      <IconButton label={TEXTS.toPages} Icon={ChevronLeft} onClick={onBack} />
    ) : (
      <Tooltip title={`${place.notebook.title} / ${place.section?.title ?? ""}`}>
        <p className="m-0 flex min-w-0 items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
          <span className="min-w-0 truncate">{place.notebook.title}</span>
          <ChevronRight size={14} aria-hidden className="shrink-0 opacity-60" />
          <span className="min-w-0 truncate font-semibold text-slate-900 dark:text-white">
            {place.section?.title}
          </span>
        </p>
      </Tooltip>
    )}
    <div className="ml-auto flex shrink-0 items-center gap-1.5">
      <SaveStatus page={page} state={state} isCompact={isNarrow} onRetry={onRetry} />
      <IconButton
        label={isExpanded ? TEXTS.exitFullscreen : TEXTS.fullscreen}
        Icon={isExpanded ? Minimize2 : Maximize2}
        onClick={onToggleExpanded}
        className="ml-1.5"
      />
      <PageMenu {...menu} />
    </div>
  </header>
);
