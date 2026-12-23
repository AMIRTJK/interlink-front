import { Ellipsis, Palette, Trash2 } from "lucide-react";
import { cn } from "@shared/lib";
import { ActionsMenu, Tooltip } from "@shared/ui";
import type { ISection, ISectionView } from "../../model";
import { TEXTS } from "../../texts";
import type { TDialog } from "../dialogs/model";
import { IconButton } from "../common/IconButton";
import { FOCUS_RING, ROW, ROW_ACTIVE, ROW_IDLE } from "../common/styles";
import { SectionIcon } from "./SectionIcon";

const ICON_SIZE = 16;

interface IProps {
  view: ISectionView;
  /** Нет у «Без раздела»: его не настраивают и не удаляют. */
  section: ISection | undefined;
  isActive: boolean;
  onSelect: () => void;
  onDialog: (dialog: TDialog) => void;
}

export const SectionRow = ({ view, section, isActive, onSelect, onDialog }: IProps) => (
  <li className="group relative">
    <Tooltip title={view.title} placement="right" mouseEnterDelay={0.6}>
      <button
        type="button"
        aria-current={isActive ? "true" : undefined}
        onClick={onSelect}
        className={cn(
          ROW,
          isActive ? ROW_ACTIVE : ROW_IDLE,
          FOCUS_RING,
          "h-10 text-sm",
          section && "pr-10",
        )}
      >
        <SectionIcon color={view.color} />
        <span className="min-w-0 truncate">{view.title}</span>
      </button>
    </Tooltip>
    {section && (
      <ActionsMenu
        items={[
          {
            key: "edit",
            icon: <Palette size={ICON_SIZE} />,
            label: TEXTS.editSection,
            onClick: () => onDialog({ kind: "edit-section", section }),
          },
          {
            key: "delete",
            icon: <Trash2 size={ICON_SIZE} />,
            label: TEXTS.deleteSection,
            danger: true,
            onClick: () => onDialog({ kind: "delete-section", section }),
          },
        ]}
      >
        <IconButton
          label={`${TEXTS.sectionActions} «${view.title}»`}
          hint={TEXTS.sectionActions}
          Icon={Ellipsis}
          className="absolute right-0.5 top-0.5 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
        />
      </ActionsMenu>
    )}
  </li>
);
