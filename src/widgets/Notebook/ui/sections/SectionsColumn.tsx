import { PanelLeftClose, Plus } from "lucide-react";
import { cn } from "@shared/lib";
import type { ILibrary } from "../../model";
import type { IPlace } from "../../lib/pages";
import { TEXTS } from "../../texts";
import { BackendInfo } from "../backend/BackendInfo";
import { BackendMark } from "../backend/BackendMark";
import { IconButton } from "../common/IconButton";
import { FOCUS_RING, ROW, ZONE_LABEL } from "../common/styles";
import type { TDialog } from "../dialogs/model";
import { NotebookPicker } from "./NotebookPicker";
import { RegistryButton } from "./RegistryButton";
import { SectionRow } from "./SectionRow";

export interface ISectionsProps {
  library: ILibrary;
  place: IPlace;
  /** Хранилище браузера доступно, разделы можно менять. */
  canEdit: boolean;
  hasRegistryNews: boolean;
  onSelectNotebook: (id: string) => void;
  onSelectSection: (id: string) => void;
  onOpenRegistry: () => void;
  onDialog: (dialog: TDialog) => void;
}

interface IProps extends ISectionsProps {
  /** На телефоне колонка занимает весь лист, и сворачивать её некуда. */
  onCollapse?: () => void;
}

export const SectionsColumn = ({
  library,
  place,
  canEdit,
  hasRegistryNews,
  onSelectNotebook,
  onSelectSection,
  onOpenRegistry,
  onDialog,
  onCollapse,
}: IProps) => (
  <nav aria-label={TEXTS.notebook} className="flex h-full min-h-0 flex-col gap-3 p-4">
    <div className="flex h-9 items-center gap-2">
      <h2 className={ZONE_LABEL}>{TEXTS.notebook}</h2>
      <BackendMark />
      {onCollapse && (
        <IconButton
          label={TEXTS.collapse}
          Icon={PanelLeftClose}
          aria-expanded
          onClick={onCollapse}
          className="ml-auto"
        />
      )}
    </div>
    <NotebookPicker
      notebooks={library.notebooks}
      current={place.notebook}
      canEdit={canEdit}
      onSelect={onSelectNotebook}
      onDialog={onDialog}
    />

    <div className="mt-2 flex items-center gap-2 px-1">
      <h3 className={ZONE_LABEL}>{TEXTS.sections}</h3>
      <BackendMark />
    </div>
    <div className="-mx-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1">
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {place.sections.map((view) => (
          <SectionRow
            key={view.id}
            view={view}
            section={canEdit ? library.sections.find(({ id }) => id === view.id) : undefined}
            isActive={view.id === place.section?.id}
            onSelect={() => onSelectSection(view.id)}
            onDialog={onDialog}
          />
        ))}
      </ul>
      {canEdit && (
        <button
          type="button"
          onClick={() => onDialog({ kind: "create-section", notebookId: place.notebook.id })}
          className={cn(
            ROW,
            FOCUS_RING,
            "mt-1 h-10 text-sm font-semibold text-th-accent-700 hover:bg-[rgb(var(--th-overlay-rgb)/0.05)] dark:text-th-accent-300",
          )}
        >
          <Plus size={17} aria-hidden className="shrink-0" />
          {TEXTS.createSection}
        </button>
      )}
    </div>

    <div className="flex flex-col gap-1">
      <RegistryButton hasNews={hasRegistryNews} onOpen={onOpenRegistry} />
      <BackendInfo />
    </div>
  </nav>
);
