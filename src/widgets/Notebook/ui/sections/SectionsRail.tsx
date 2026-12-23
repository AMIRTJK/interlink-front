import { PanelLeftOpen } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import type { IPlace } from "../../lib/pages";
import { TEXTS } from "../../texts";
import { BackendInfo } from "../backend/BackendInfo";
import { IconButton } from "../common/IconButton";
import { FOCUS_RING, ROW, ROW_ACTIVE, ROW_IDLE } from "../common/styles";
import { RegistryButton } from "./RegistryButton";
import { SectionIcon } from "./SectionIcon";

interface IProps {
  place: IPlace;
  hasRegistryNews: boolean;
  onExpand: () => void;
  onSelectSection: (id: string) => void;
  onOpenRegistry: () => void;
}

/** Свёрнутая колонка: закладки разделов остаются под рукой. */
export const SectionsRail = ({
  place,
  hasRegistryNews,
  onExpand,
  onSelectSection,
  onOpenRegistry,
}: IProps) => (
  <nav aria-label={TEXTS.sections} className="flex h-full min-h-0 flex-col items-center gap-3 py-4">
    <IconButton
      label={TEXTS.expand}
      Icon={PanelLeftOpen}
      aria-expanded={false}
      onClick={onExpand}
    />
    <ul className="m-0 flex min-h-0 flex-1 list-none flex-col gap-1 overflow-y-auto overscroll-contain p-1">
      {place.sections.map(({ id, title, color }) => {
        const isActive = id === place.section?.id;
        return (
          <li key={id}>
            <Tooltip title={title} placement="right">
              <button
                type="button"
                aria-label={title}
                aria-current={isActive ? "true" : undefined}
                onClick={() => onSelectSection(id)}
                className={cn(
                  ROW,
                  isActive ? ROW_ACTIVE : ROW_IDLE,
                  FOCUS_RING,
                  "size-10 justify-center px-0",
                )}
              >
                <SectionIcon color={color} />
              </button>
            </Tooltip>
          </li>
        );
      })}
    </ul>
    <Tooltip title={hasRegistryNews ? TEXTS.registryNews : TEXTS.registry} placement="right">
      <span>
        <RegistryButton isCompact hasNews={hasRegistryNews} onOpen={onOpenRegistry} />
      </span>
    </Tooltip>
    <BackendInfo isCompact />
  </nav>
);
