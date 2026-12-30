import type { CSSProperties, ReactNode } from "react";
import { cn } from "@shared/lib";
import type { IBlank, TBlock } from "../model";
import { PAPER_THEMES } from "../paperThemes";
import { SheetBlock } from "./SheetBlock";
import "./sheet.css";

interface IProps {
  blank: IBlank;
  /** Обёртка блока в редакторе; без неё лист только для просмотра. */
  renderFrame?: (block: TBlock, index: number, content: ReactNode) => ReactNode;
  /** Слой поверх блоков: направляющие при перетаскивании. */
  children?: ReactNode;
}

type TSheetStyle = CSSProperties & Record<"--sheet-from" | "--sheet-to", string>;

const placementStyle = ({ placement }: TBlock): CSSProperties | undefined =>
  placement
    ? { left: `${placement.x}%`, top: `${placement.y}%`, width: `${placement.width}%` }
    : undefined;

/** Лист 210×297 во всю ширину родителя. */
export const A4Sheet = ({ blank, renderFrame, children }: IProps) => {
  const theme = PAPER_THEMES[blank.theme];
  const style: TSheetStyle = { "--sheet-from": theme.from, "--sheet-to": theme.to };
  return (
    <div className="hr-sheet" data-sheet style={style}>
      {/* Свободные блоки остаются в том же списке: перенос в другого родителя
          пересоздал бы узел и оборвал перетаскивание. */}
      <div className="hr-sheet__flow">
        {blank.blocks.map((block, index) => {
          const content = <SheetBlock block={block} />;
          return (
            <div
              key={block.id}
              className={cn("hr-sheet__block", block.placement && "hr-sheet__block--placed")}
              style={placementStyle(block)}
            >
              {renderFrame ? renderFrame(block, index, content) : content}
            </div>
          );
        })}
      </div>
      {children}
    </div>
  );
};
